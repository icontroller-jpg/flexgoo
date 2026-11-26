from django.conf import settings
from django.db import transaction
from google.auth.transport import requests as google_requests
from google.oauth2 import id_token as google_id_token
from rest_framework.exceptions import APIException, AuthenticationFailed
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenObtainPairView

from deliveries.models import Rider
from .models import User
from .serializers import LoginSerializer, user_payload


class GoogleNotConfigured(APIException):
    status_code = 503
    default_detail = 'Google sign-in is not set up yet.'


class LoginView(TokenObtainPairView):
    serializer_class = LoginSerializer
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = 'login'


class GoogleLoginView(APIView):
    """Verifies a Google ID token. New accounts become customers, or pending riders."""
    authentication_classes = []
    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = 'google'

    def post(self, request):
        if not settings.GOOGLE_CLIENT_ID:
            raise GoogleNotConfigured()

        credential = request.data.get('credential')
        if not credential:
            raise AuthenticationFailed('Google sign-in failed. Please try again.')

        try:
            info = google_id_token.verify_oauth2_token(
                credential, google_requests.Request(), settings.GOOGLE_CLIENT_ID,
                clock_skew_in_seconds=10,
            )
        except ValueError:
            raise AuthenticationFailed('Google sign-in failed. Please try again.')

        if not info.get('email_verified'):
            raise AuthenticationFailed('Your Google email is not verified.')

        sub = info['sub']
        with transaction.atomic():
            user = User.objects.filter(google_sub=sub).first()
            if user is None:
                # The role is decided once, here. Dispatch can never be created this way.
                role = 'rider' if request.data.get('intent') == 'rider' else 'customer'
                email = info.get('email', '')
                first = info.get('given_name') or info.get('name') or email.split('@')[0]
                user = User(username=f'g_{sub}', email=email, first_name=first[:150],
                            google_sub=sub, role=role)
                user.set_unusable_password()
                user.save()
                if role == 'rider':
                    Rider.objects.create(user=user, label='', vehicle='', is_active=False)

        if not user.is_active or user.role == 'dispatch':
            raise AuthenticationFailed('This account cannot sign in here.')

        refresh = RefreshToken.for_user(user)
        return Response({
            'access': str(refresh.access_token),
            'refresh': str(refresh),
            'user': user_payload(user),
        })


class MeView(APIView):
    """The frontend polls this so a pending rider sees approval without logging in again."""

    def get(self, request):
        return Response(user_payload(request.user))