from rest_framework import serializers
from accounts.serializers import UserSerializer
from projects.serializers import ProjectSerializer
from projects.models import Project
from accounts.models import User
from .models import Task


class TaskSerializer(serializers.ModelSerializer):
    project_detail = ProjectSerializer(source='project', read_only=True)
    assigned_to_detail = UserSerializer(source='assigned_to', read_only=True)
    created_by = UserSerializer(read_only=True)

    class Meta:
        model = Task
        fields = [
            'id', 'project', 'project_detail', 'title', 'description', 'assigned_to',
            'assigned_to_detail', 'status', 'priority', 'due_date', 'created_by', 'created_at', 'updated_at'
        ]

    def validate(self, attrs):
        project = attrs.get('project') or getattr(self.instance, 'project', None)
        assigned_to = attrs.get('assigned_to') or getattr(self.instance, 'assigned_to', None)
        if assigned_to and project and not project.members.filter(id=assigned_to.id).exists():
            raise serializers.ValidationError('Assigned user must be a member of this project.')
        return attrs
