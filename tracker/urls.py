from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'projects', views.ProjectViewSet, basename='project')
router.register(r'sprints', views.SprintViewSet, basename='sprint')
router.register(r'features', views.FeatureViewSet, basename='feature')
router.register(r'workitems', views.WorkItemViewSet, basename='workitem')
router.register(r'auditlogs', views.AuditLogViewSet, basename='auditlog')
router.register(r'users', views.UserViewSet, basename='user')
router.register(r'comments', views.CommentViewSet, basename='comment')
router.register(r'notifications', views.NotificationViewSet, basename='notification')

urlpatterns = [
    path('', include(router.urls)),
    path('dashboard-stats/', views.dashboard_stats, name='dashboard-stats'),
    path('register/', views.register, name='register'),
    path('me/', views.me, name='me'),
]
