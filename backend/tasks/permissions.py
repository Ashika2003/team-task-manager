from rest_framework.permissions import BasePermission, SAFE_METHODS


class TaskAccessPermission(BasePermission):
    def has_object_permission(self, request, view, obj):
        if request.user.role == 'admin':
            return True
        if request.method in SAFE_METHODS or view.action == 'update_status':
            return obj.assigned_to_id == request.user.id
        return False
