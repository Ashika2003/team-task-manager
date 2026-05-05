from datetime import date, timedelta
from django.core.management.base import BaseCommand
from accounts.models import User
from projects.models import Project
from tasks.models import Task


class Command(BaseCommand):
    help = 'Create demo admin/member users, project, and tasks.'

    def handle(self, *args, **options):
        admin, _ = User.objects.get_or_create(
            email='admin@example.com',
            defaults={'username': 'admin', 'role': 'admin'}
        )
        admin.set_password('admin123')
        admin.save()

        member, _ = User.objects.get_or_create(
            email='member@example.com',
            defaults={'username': 'member', 'role': 'member'}
        )
        member.set_password('member123')
        member.save()

        project, _ = Project.objects.get_or_create(
            name='Demo Project',
            defaults={'description': 'Demo project for Team Task Manager.', 'created_by': admin}
        )
        project.members.add(admin, member)

        Task.objects.get_or_create(
            title='Create login page',
            project=project,
            defaults={
                'description': 'Build login UI and connect API.',
                'assigned_to': member,
                'status': 'in_progress',
                'priority': 'high',
                'due_date': date.today() + timedelta(days=2),
                'created_by': admin,
            }
        )
        Task.objects.get_or_create(
            title='Fix overdue task sample',
            project=project,
            defaults={
                'description': 'Sample overdue task for dashboard.',
                'assigned_to': member,
                'status': 'todo',
                'priority': 'medium',
                'due_date': date.today() - timedelta(days=1),
                'created_by': admin,
            }
        )
        self.stdout.write(self.style.SUCCESS('Demo data created.'))
