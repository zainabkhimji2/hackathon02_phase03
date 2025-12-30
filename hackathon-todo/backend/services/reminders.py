from datetime import datetime, timedelta
from typing import List, Optional
from sqlmodel import Session, select
from models import Task
from sqlalchemy import and_


class ReminderService:
    def __init__(self, session: Session):
        self.session = session

    def create_reminder(self, task_id: str, reminder_time: datetime, user_id: str) -> dict:
        """
        Creates a reminder for a task at a specific time.
        In a real implementation, this would integrate with a notification system.
        """
        # In a real implementation, you would store reminders in a separate table
        # and potentially integrate with a job scheduler like Celery or APScheduler
        return {
            "task_id": task_id,
            "reminder_time": reminder_time,
            "user_id": user_id,
            "status": "scheduled"
        }

    def get_upcoming_reminders(self, user_id: str, minutes_ahead: int = 5) -> List[Task]:
        """
        Gets tasks with reminders that are upcoming within the specified time window.
        """
        time_threshold = datetime.utcnow() + timedelta(minutes=minutes_ahead)

        # Find tasks that are not completed and have due dates within the threshold
        upcoming_tasks_query = select(Task).where(
            and_(
                Task.user_id == user_id,
                Task.is_completed == False,
                Task.due_date <= time_threshold,
                Task.due_date > datetime.utcnow()
            )
        )

        upcoming_tasks = self.session.exec(upcoming_tasks_query).all()
        return upcoming_tasks

    def schedule_reminders_for_user(self, user_id: str) -> List[dict]:
        """
        Schedules all reminders for tasks belonging to a user.
        In a real implementation, this would set up actual scheduled jobs.
        """
        # Get all tasks for the user that have due dates and are not completed
        user_tasks_query = select(Task).where(
            and_(
                Task.user_id == user_id,
                Task.is_completed == False,
                Task.due_date.is_not(None)
            )
        )

        user_tasks = self.session.exec(user_tasks_query).all()
        scheduled_reminders = []

        for task in user_tasks:
            if task.due_date:
                # Create a reminder 30 minutes before the due date
                reminder_time = task.due_date - timedelta(minutes=30)
                if reminder_time > datetime.utcnow():
                    reminder = self.create_reminder(str(task.id), reminder_time, str(user_id))
                    scheduled_reminders.append(reminder)

        return scheduled_reminders

    def check_and_send_reminders(self) -> List[Task]:
        """
        Checks for tasks that need to be reminded now and processes them.
        This would typically be run by a scheduled job every minute or so.
        """
        now = datetime.utcnow()
        # Find tasks that have due dates within the next few minutes and haven't been reminded yet
        # (In a real implementation, you'd have a separate reminders table with status tracking)

        # For now, we'll just return tasks that are due soon
        imminent_tasks_query = select(Task).where(
            and_(
                Task.is_completed == False,
                Task.due_date <= now + timedelta(minutes=1),
                Task.due_date >= now - timedelta(minutes=1)
            )
        )

        imminent_tasks = self.session.exec(imminent_tasks_query).all()
        return imminent_tasks

    def process_time_based_alerts(self) -> List[dict]:
        """
        Process time-based alerts for tasks based on user preferences.
        This could include email notifications, push notifications, etc.
        """
        now = datetime.utcnow()
        alerts_processed = []

        # Get all tasks that have due dates in the next 15 minutes (for example)
        upcoming_tasks_query = select(Task).where(
            and_(
                Task.is_completed == False,
                Task.due_date > now,
                Task.due_date <= now + timedelta(minutes=15)
            )
        )

        upcoming_tasks = self.session.exec(upcoming_tasks_query).all()

        for task in upcoming_tasks:
            # Calculate time until due
            time_until_due = task.due_date - now
            minutes_until_due = int(time_until_due.total_seconds() / 60)

            # Determine alert type based on time until due
            if minutes_until_due <= 5:
                alert_type = "urgent"
            elif minutes_until_due <= 15:
                alert_type = "upcoming"
            else:
                alert_type = "scheduled"

            # Create alert record
            alert = {
                "task_id": str(task.id),
                "user_id": str(task.user_id),
                "task_title": task.title,
                "due_time": task.due_date.isoformat(),
                "time_until_due_minutes": minutes_until_due,
                "alert_type": alert_type,
                "timestamp": now.isoformat(),
                "status": "sent"  # In a real implementation, this would be updated after sending
            }

            alerts_processed.append(alert)

        return alerts_processed

    def schedule_time_based_reminders(self, task: Task, user_timezone: str = "UTC") -> List[dict]:
        """
        Schedule time-based reminders for a specific task based on user preferences.
        """
        if not task.due_date:
            return []

        reminders_created = []
        now = datetime.utcnow()

        # Define reminder times before due date (in minutes)
        reminder_times = [60, 30, 15, 5]  # 1 hour, 30 min, 15 min, 5 min before

        for minutes_before in reminder_times:
            reminder_time = task.due_date - timedelta(minutes=minutes_before)

            # Only schedule if the reminder time is in the future
            if reminder_time > now:
                reminder = {
                    "task_id": str(task.id),
                    "user_id": str(task.user_id),
                    "reminder_time": reminder_time.isoformat(),
                    "minutes_before": minutes_before,
                    "status": "scheduled"
                }
                reminders_created.append(reminder)

        return reminders_created