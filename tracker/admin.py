from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from django.contrib.auth.models import User
from .models import Project, Sprint, Feature, WorkItem, AuditLog, Comment, Notification


class CustomUserAdmin(UserAdmin):
    list_display = ('username', 'email', 'first_name', 'last_name', 'role_display', 'is_active')
    list_filter = ('is_superuser', 'is_staff', 'is_active')

    def role_display(self, obj):
        if obj.is_superuser: return 'Admin'
        if obj.is_staff: return 'Manager'
        return 'Developer'
    role_display.short_description = 'Role'


admin.site.unregister(User)
admin.site.register(User, CustomUserAdmin)
admin.site.register(Project)
admin.site.register(Sprint)
admin.site.register(Feature)
admin.site.register(WorkItem)
admin.site.register(AuditLog)
admin.site.register(Comment)
admin.site.register(Notification)
