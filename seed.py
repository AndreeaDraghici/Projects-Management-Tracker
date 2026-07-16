"""
Seed script - populates the database with realistic test data.
Run: python seed.py   (from the project root with venv active)
"""
import os
import django

os.chdir(os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from django.contrib.auth.models import User
from tracker.models import Project, Sprint, WorkItem, AuditLog
from datetime import date

print("Seeding database...")

# Users
if not User.objects.filter(username='admin').exists():
    User.objects.create_superuser('admin', 'admin@ewm.local', 'admin1234')
    print("  Created superuser: admin / admin1234")

users_data = [
    ('alice', 'Alice', 'Pop'),
    ('bob', 'Bob', 'Ionescu'),
    ('carol', 'Carol', 'Marin'),
]
users = {}
for uname, first, last in users_data:
    u, created = User.objects.get_or_create(username=uname, defaults={
        'first_name': first, 'last_name': last, 'email': f'{uname}@ewm.local'
    })
    if created:
        u.set_password('pass1234')
        u.save()
    users[uname] = u
print(f"  Users: {list(users.keys())}")

# Projects
projects_data = [
    ('EWM Portal', 'Main customer-facing web portal.'),
    ('Mobile App', 'iOS & Android companion application.'),
    ('Data Pipeline', 'ETL pipeline for analytics warehouse.'),
]
projects = {}
for pname, pdesc in projects_data:
    p, _ = Project.objects.get_or_create(name=pname, defaults={'description': pdesc})
    projects[pname] = p
print(f"  Projects: {list(projects.keys())}")

# Sprints
sprints_data = [
    ('Sprint 1', date(2026, 5, 1), date(2026, 5, 14), 'EWM Portal'),
    ('Sprint 2', date(2026, 5, 15), date(2026, 5, 28), 'EWM Portal'),
    ('Sprint 1', date(2026, 6, 1), date(2026, 6, 14), 'Mobile App'),
    ('Sprint 1', date(2026, 6, 1), date(2026, 6, 30), 'Data Pipeline'),
]
sprints = {}
for sname, sstart, send, pname in sprints_data:
    s, _ = Sprint.objects.get_or_create(
        name=sname, project=projects[pname],
        defaults={'start_date': sstart, 'end_date': send}
    )
    sprints[f"{pname}-{sname}"] = s
print(f"  Sprints: {len(sprints)}")

# Work Items
wi_data = [
    ('Login page crashes on mobile Safari', 'Bug', 'Critical', 'In Progress', 'EWM Portal-Sprint 1', 'alice'),
    ('Implement JWT refresh token flow', 'Feature', 'High', 'Done', 'EWM Portal-Sprint 1', 'bob'),
    ('Add pagination to work items list', 'Feature', 'Medium', 'Done', 'EWM Portal-Sprint 1', 'carol'),
    ('Fix XSS vulnerability in comment box', 'Bug', 'Critical', 'Done', 'EWM Portal-Sprint 1', 'alice'),
    ('Dashboard KPI cards component', 'Feature', 'High', 'In Progress', 'EWM Portal-Sprint 2', 'bob'),
    ('Pie chart integration with Recharts', 'Feature', 'Medium', 'New', 'EWM Portal-Sprint 2', 'carol'),
    ('Audit log timeline UI', 'Feature', 'Medium', 'New', 'EWM Portal-Sprint 2', 'alice'),
    ('DataGrid sorting not working on date column', 'Bug', 'High', 'Blocked', 'EWM Portal-Sprint 2', 'bob'),
    ('Push notifications - iOS', 'Feature', 'High', 'In Progress', 'Mobile App-Sprint 1', 'carol'),
    ('Offline mode caching', 'Feature', 'Medium', 'New', 'Mobile App-Sprint 1', 'alice'),
    ('Biometric login support', 'Feature', 'High', 'New', 'Mobile App-Sprint 1', 'bob'),
    ('App crashes after session timeout', 'Bug', 'Critical', 'In Progress', 'Mobile App-Sprint 1', 'carol'),
    ('Kafka consumer lag monitoring', 'Task', 'Medium', 'Done', 'Data Pipeline-Sprint 1', 'bob'),
    ('Add retry logic to ETL loader', 'Feature', 'High', 'In Progress', 'Data Pipeline-Sprint 1', 'alice'),
    ('Schema validation for raw events', 'Task', 'Medium', 'New', 'Data Pipeline-Sprint 1', 'carol'),
    ('PostgreSQL index optimisation', 'Task', 'Low', 'New', 'Data Pipeline-Sprint 1', 'bob'),
]

for title, itype, prio, status, sprint_key, uname in wi_data:
    WorkItem.objects.get_or_create(
        title=title,
        defaults={
            'item_type': itype,
            'priority': prio,
            'status': status,
            'sprint': sprints.get(sprint_key),
            'assignee': users.get(uname),
            'description': f'Automatically seeded work item - {itype}.',
        }
    )
print(f"  Work items: {WorkItem.objects.count()}")
print("Done.")
