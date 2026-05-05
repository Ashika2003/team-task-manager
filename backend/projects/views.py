from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Project
from .serializers import ProjectSerializer, AddMemberSerializer
from .permissions import IsAdminRole, ProjectAccessPermission
from accounts.models import User


class ProjectViewSet(viewsets.ModelViewSet):
    serializer_class = ProjectSerializer

    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin':
            return Project.objects.all().prefetch_related('members').select_related('created_by').order_by('-created_at')
        return Project.objects.filter(members=user).prefetch_related('members').select_related('created_by').order_by('-created_at')

    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy', 'add_member']:
            return [IsAdminRole()]
        return [ProjectAccessPermission()]

    def perform_create(self, serializer):
        project = serializer.save(created_by=self.request.user)
        project.members.add(self.request.user)

    @action(detail=True, methods=['post'], url_path='add-member')
    def add_member(self, request, pk=None):
        project = self.get_object()
        serializer = AddMemberSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = User.objects.get(id=serializer.validated_data['user_id'])
        project.members.add(user)
        return Response({'message': 'Member added successfully.'}, status=status.HTTP_200_OK)
