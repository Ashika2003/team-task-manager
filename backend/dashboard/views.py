from datetime import date
from rest_framework.views import APIView
from rest_framework.response import Response
from tasks.models import Task
from projects.models import Project


class DashboardView(APIView):
    def get(self, request):
        user = request.user
        if user.role == 'admin':
            tasks = Task.objects.all()
            projects = Project.objects.all()
        else:
            tasks = Task.objects.filter(assigned_to=user)
            projects = Project.objects.filter(members=user)

        data = {
            'total_projects': projects.count(),
            'total_tasks': tasks.count(),
            'todo': tasks.filter(status='todo').count(),
            'in_progress': tasks.filter(status='in_progress').count(),
            'done': tasks.filter(status='done').count(),
            'overdue': tasks.exclude(status='done').filter(due_date__lt=date.today()).count(),
            'high_priority': tasks.filter(priority='high').count(),
        }
        return Response(data)
