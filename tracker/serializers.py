from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Project, Sprint, Feature, WorkItem, AuditLog, Comment, Notification


class UserSerializer(serializers.ModelSerializer):
    role = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id', 'username', 'first_name', 'last_name', 'email', 'is_staff', 'is_superuser', 'role']

    def get_role(self, obj):
        if obj.is_superuser:
            return 'Admin'
        if obj.is_staff:
            return 'Manager'
        return 'Developer'


class ProjectSerializer(serializers.ModelSerializer):
    class Meta:
        model = Project
        fields = '__all__'


class SprintSerializer(serializers.ModelSerializer):
    project_name = serializers.CharField(source='project.name', read_only=True)

    class Meta:
        model = Sprint
        fields = '__all__'


class FeatureSerializer(serializers.ModelSerializer):
    project_name = serializers.CharField(source='project.name', read_only=True)
    work_items_count = serializers.IntegerField(source='work_items.count', read_only=True)

    class Meta:
        model = Feature
        fields = '__all__'


class AuditLogSerializer(serializers.ModelSerializer):
    user_username = serializers.CharField(source='user.username', read_only=True)

    class Meta:
        model = AuditLog
        fields = '__all__'


class CommentSerializer(serializers.ModelSerializer):
    author_username = serializers.CharField(source='author.username', read_only=True)

    class Meta:
        model = Comment
        fields = ['id', 'work_item', 'author', 'author_username', 'text', 'created_at']
        read_only_fields = ['author', 'created_at']


class WorkItemSerializer(serializers.ModelSerializer):
    assignee_username = serializers.CharField(source='assignee.username', read_only=True)
    sprint_name = serializers.CharField(source='sprint.name', read_only=True)
    feature_title = serializers.CharField(source='feature.title', read_only=True)
    feature_project_name = serializers.CharField(source='feature.project.name', read_only=True)
    audit_logs = AuditLogSerializer(many=True, read_only=True)

    class Meta:
        model = WorkItem
        fields = '__all__'


class WorkItemWriteSerializer(serializers.ModelSerializer):
    class Meta:
        model = WorkItem
        fields = '__all__'


class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = ['id', 'work_item', 'notification_type', 'message', 'is_read', 'created_at']
        read_only_fields = ['created_at']
