from django.db.models import Count
from rest_framework import viewsets, permissions
from rest_framework.decorators import api_view, permission_classes, action
from rest_framework.response import Response
from rest_framework import status as drf_status
from django.contrib.auth.models import User

from .models import Project, Sprint, Feature, WorkItem, AuditLog, Comment, Notification
from .serializers import (
    ProjectSerializer, SprintSerializer, FeatureSerializer,
    WorkItemSerializer, WorkItemWriteSerializer,
    AuditLogSerializer, UserSerializer,
    CommentSerializer, NotificationSerializer,
)


def _notify(recipient, work_item, notification_type, message, actor):
    if recipient and recipient != actor:
        Notification.objects.create(
            recipient=recipient,
            work_item=work_item,
            notification_type=notification_type,
            message=message,
        )


class ProjectViewSet(viewsets.ModelViewSet):
    queryset = Project.objects.all().order_by('id')
    serializer_class = ProjectSerializer
    permission_classes = [permissions.IsAuthenticated]


class SprintViewSet(viewsets.ModelViewSet):
    queryset = Sprint.objects.select_related('project').all().order_by('id')
    serializer_class = SprintSerializer
    permission_classes = [permissions.IsAuthenticated]


class FeatureViewSet(viewsets.ModelViewSet):
    queryset = Feature.objects.select_related('project').annotate(
        work_items_count=Count('work_items')
    ).all().order_by('project', 'created_at')
    serializer_class = FeatureSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        qs = super().get_queryset()
        project_id = self.request.query_params.get('project')
        if project_id:
            qs = qs.filter(project_id=project_id)
        return qs


class WorkItemViewSet(viewsets.ModelViewSet):
    queryset = (
        WorkItem.objects
        .select_related('sprint', 'assignee', 'feature', 'feature__project')
        .prefetch_related('audit_logs')
        .all()
        .order_by('-created_at')
    )
    permission_classes = [permissions.IsAuthenticated]

    def get_serializer_class(self):
        if self.action in ('create', 'update', 'partial_update'):
            return WorkItemWriteSerializer
        return WorkItemSerializer

    def get_queryset(self):
        qs = super().get_queryset()
        feature_id = self.request.query_params.get('feature')
        if feature_id:
            qs = qs.filter(feature_id=feature_id)
        return qs

    def perform_update(self, serializer):
        old = self.get_object()
        old_status = old.status
        old_due_date = old.due_date
        old_assignee = old.assignee
        actor = self.request.user

        instance = serializer.save()

        if old_status != instance.status:
            AuditLog.objects.create(
                work_item=instance,
                user=actor,
                message=f'Status changed from "{old_status}" to "{instance.status}"',
            )
            _notify(
                instance.assignee, instance, 'status_change',
                f'Task "{instance.title}": status changed from "{old_status}" to "{instance.status}"',
                actor,
            )

        if old_due_date != instance.due_date:
            date_str = instance.due_date.strftime('%b %d, %Y') if instance.due_date else 'removed'
            _notify(
                instance.assignee, instance, 'due_date_change',
                f'Task "{instance.title}": due date updated to {date_str}',
                actor,
            )

        if old_assignee != instance.assignee and instance.assignee:
            _notify(
                instance.assignee, instance, 'assignee_change',
                f'You have been assigned to task "{instance.title}"',
                actor,
            )


class AuditLogViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = AuditLog.objects.select_related('work_item', 'user').all()
    serializer_class = AuditLogSerializer
    permission_classes = [permissions.IsAuthenticated]


class UserViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = User.objects.all().order_by('username')
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]


class CommentViewSet(viewsets.ModelViewSet):
    serializer_class = CommentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        work_item_id = self.request.query_params.get('work_item')
        if work_item_id:
            return Comment.objects.filter(work_item_id=work_item_id).select_related('author')
        return Comment.objects.none()

    def perform_create(self, serializer):
        comment = serializer.save(author=self.request.user)
        work_item = comment.work_item
        _notify(
            work_item.assignee, work_item, 'comment',
            f'{self.request.user.username} commented on "{work_item.title}"',
            self.request.user,
        )


class NotificationViewSet(viewsets.GenericViewSet):
    serializer_class = NotificationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Notification.objects.filter(recipient=self.request.user)

    def list(self, request):
        qs = self.get_queryset()
        return Response(self.get_serializer(qs, many=True).data)

    def partial_update(self, request, pk=None):
        n = self.get_queryset().get(pk=pk)
        n.is_read = True
        n.save()
        return Response(self.get_serializer(n).data)

    @action(detail=False, methods=['post'])
    def mark_all_read(self, request):
        self.get_queryset().filter(is_read=False).update(is_read=True)
        return Response({'status': 'ok'})


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def dashboard_stats(request):
    status_counts = WorkItem.objects.values('status').annotate(count=Count('id'))
    counts = {item['status']: item['count'] for item in status_counts}
    new_c = counts.get('New', 0)
    ip_c = counts.get('In Progress', 0)
    done_c = counts.get('Done', 0)
    blocked_c = counts.get('Blocked', 0)
    total = sum(counts.values())

    type_counts = WorkItem.objects.values('item_type').annotate(count=Count('id'))
    by_type = [{'name': i['item_type'], 'count': i['count']} for i in type_counts]

    priority_counts = WorkItem.objects.values('priority').annotate(count=Count('id'))
    PRIORITY_ORDER = ['Critical', 'High', 'Medium', 'Low']
    priority_map = {i['priority']: i['count'] for i in priority_counts}
    by_priority = [{'name': p, 'count': priority_map.get(p, 0)} for p in PRIORITY_ORDER]

    return Response({
        'kpi': {'new': new_c, 'in_progress': ip_c, 'done': done_c, 'blocked': blocked_c, 'total': total},
        'counts': {
            'projects': Project.objects.count(),
            'features': Feature.objects.count(),
        },
        'pie_data': [
            {'name': 'New', 'value': new_c, 'color': '#42a5f5'},
            {'name': 'In Progress', 'value': ip_c, 'color': '#ffa726'},
            {'name': 'Done', 'value': done_c, 'color': '#66bb6a'},
            {'name': 'Blocked', 'value': blocked_c, 'color': '#ef5350'},
        ],
        'by_type': by_type,
        'by_priority': by_priority,
    })


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def register(request):
    username = request.data.get('username', '').strip()
    password = request.data.get('password', '')
    email = request.data.get('email', '').strip()
    first_name = request.data.get('first_name', '').strip()
    last_name = request.data.get('last_name', '').strip()
    if not username or not password:
        return Response({'error': 'Username and password are required.'}, status=drf_status.HTTP_400_BAD_REQUEST)
    if len(password) < 6:
        return Response({'error': 'Password must be at least 6 characters.'}, status=drf_status.HTTP_400_BAD_REQUEST)
    if User.objects.filter(username=username).exists():
        return Response({'error': 'Username already taken.'}, status=drf_status.HTTP_400_BAD_REQUEST)
    User.objects.create_user(username=username, password=password, email=email,
                             first_name=first_name, last_name=last_name)
    return Response({'message': 'Account created. You can now log in.'}, status=drf_status.HTTP_201_CREATED)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def me(request):
    return Response(UserSerializer(request.user).data)
