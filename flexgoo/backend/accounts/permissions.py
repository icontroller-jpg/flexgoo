from rest_framework.permissions import BasePermission


class HasRole(BasePermission):
    role = None

    def has_permission(self, request, view):
        u = request.user
        return bool(u and u.is_authenticated and u.is_active and u.role == self.role)


class IsDispatch(HasRole):
    role = 'dispatch'


class IsRider(HasRole):
    role = 'rider'

    def has_permission(self, request, view):
        if not super().has_permission(request, view):
            return False
        profile = getattr(request.user, 'rider_profile', None)
        return bool(profile and profile.is_active)