from rest_framework import exceptions
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer


def clean_username(value):
    # Staff may log in with a phone number: ignore spaces and a leading +
    return value.strip().replace(' ', '').lstrip('+')


def user_payload(user):
    """What the frontend is told about the signed-in user."""
    rider = getattr(user, 'rider_profile', None)
    approved = True if user.role != 'rider' else bool(rider and rider.is_active)
    live = bool(rider and rider.is_active)
    return {
        'id': user.id,
        'name': user.first_name or user.username,
        'email': user.email,
        'role': user.role,
        'approved': approved,
        'rider_id': rider.id if live else None,
        'rider_name': rider.name if live else None,
    }


class LoginSerializer(TokenObtainPairSerializer):
    """Username + password sign-in for dispatch and PIN riders."""

    def validate(self, attrs):
        attrs = {**attrs, 'username': clean_username(attrs['username'])}
        data = super().validate(attrs)
        user = self.user

        if user.role not in ('rider', 'dispatch'):
            raise exceptions.AuthenticationFailed('This account cannot sign in here.')

        rider = getattr(user, 'rider_profile', None)
        if user.role == 'rider' and (not rider or not rider.is_active):
            raise exceptions.AuthenticationFailed('This rider account is not active.')

        data['user'] = user_payload(user)
        return data