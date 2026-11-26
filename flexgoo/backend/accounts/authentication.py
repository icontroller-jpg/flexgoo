from rest_framework.exceptions import AuthenticationFailed
from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework_simplejwt.exceptions import TokenError


class OptionalJWTAuthentication(JWTAuthentication):
    """Uses the login token if it is valid, otherwise treats the caller as a guest.
    Used for booking, which must work for guests and signed-in customers alike."""

    def authenticate(self, request):
        try:
            return super().authenticate(request)
        except (AuthenticationFailed, TokenError):
            return None