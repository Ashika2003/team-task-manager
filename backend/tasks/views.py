from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Task
from .serializers import TaskSerializer
from .permissions import TaskAccessPermission
from projects.permissions import IsAdminRole


class TaskViewSet(viewsets.ModelViewSet):
    serializer_class = TaskSerializer

    def get_queryset(self):
        user = self.request.user
        qs = Task.objects.select_related('project', 'assigned_to', 'created_by').order_by('-created_at')
        if user.role == 'admin':
            return qs
        return qs.filter(assigned_to=user)

    def get_permissions(self):
        if self.action in ['create', 'destroy']:
            return [IsAdminRole()]
        if self.action in ['update', 'partial_update'] and self.request.user.role != 'admin':
            return [TaskAccessPermission()]
        return [TaskAccessPermission()]

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)

    def update(self, request, *args, **kwargs):
        if request.user.role != 'admin':
            allowed = {'status'}
            if set(request.data.keys()) - allowed:
                return Response({'detail': 'Members can update only task status.'}, status=status.HTTP_403_FORBIDDEN)
        return super().update(request, *args, **kwargs)

    def partial_update(self, request, *args, **kwargs):
        if request.user.role != 'admin':
            allowed = {'status'}
            if set(request.data.keys()) - allowed:
                return Response({'detail': 'Members can update only task status.'}, status=status.HTTP_403_FORBIDDEN)
        return super().partial_update(request, *args, **kwargs)

    @action(detail=True, methods=['patch'], url_path='status')
    def update_status(self, request, pk=None):
        task = self.get_object()
        status_value = request.data.get('status')
        valid_statuses = [choice[0] for choice in Task.STATUS_CHOICES]
        if status_value not in valid_statuses:
            return Response({'status': 'Invalid status.'}, status=status.HTTP_400_BAD_REQUEST)
        task.status = status_value
        task.save()
        return Response(TaskSerializer(task).data)
