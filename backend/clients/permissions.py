from rest_framework import permissions


class IsOwner(permissions.BasePermission):
    """
    Custom permission to ensure users can only access, view, modify, or delete
    their own client profile. Access to another user's profile is strictly forbidden.
    """

    message = "You do not have permission to access another user's profile."

    def has_object_permission(self, request, view, obj):
        return hasattr(obj, "user") and obj.user == request.user
