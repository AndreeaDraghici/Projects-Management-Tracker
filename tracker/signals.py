from django.db.models.signals import post_save
from django.dispatch import receiver
from .models import WorkItem, AuditLog, Notification


@receiver(post_save, sender=WorkItem)
def log_work_item_creation(sender, instance, created, **kwargs):
    if created:
        AuditLog.objects.create(
            work_item=instance,
            user=instance.assignee,
            message=f'Work item created with status "{instance.status}"',
        )
        if instance.assignee:
            Notification.objects.create(
                recipient=instance.assignee,
                work_item=instance,
                notification_type='assignee_change',
                message=f'You have been assigned to new task "{instance.title}"',
            )
