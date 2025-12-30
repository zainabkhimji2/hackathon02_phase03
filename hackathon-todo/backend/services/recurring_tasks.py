from datetime import datetime, timedelta
from typing import List, Optional
from sqlmodel import Session, select
from models import Task
from models import User


class RecurringTaskService:
    def __init__(self, session: Session):
        self.session = session

    def create_next_occurrences(self, recurring_task: Task) -> List[Task]:
        """
        Creates the next occurrences of a recurring task based on its recurrence rule.
        Returns a list of new task instances created.
        """
        if not recurring_task.recurrence_rule:
            return []

        new_tasks = []

        # Parse the recurrence rule - assuming it's stored as a string in ISO format
        # For example: "FREQ=DAILY;INTERVAL=1;COUNT=10" or similar
        recurrence_parts = recurring_task.recurrence_rule.split(';')
        rule_dict = {}
        for part in recurrence_parts:
            if '=' in part:
                key, value = part.split('=', 1)
                rule_dict[key] = value

        frequency = rule_dict.get('FREQ', 'DAILY').lower()
        interval = int(rule_dict.get('INTERVAL', '1'))
        count = int(rule_dict.get('COUNT', '1')) if 'COUNT' in rule_dict else None
        until_date_str = rule_dict.get('UNTIL')

        until_date = None
        if until_date_str:
            try:
                until_date = datetime.fromisoformat(until_date_str.replace('Z', '+00:00'))
            except ValueError:
                # If parsing fails, try other formats
                try:
                    until_date = datetime.strptime(until_date_str, '%Y%m%dT%H%M%S')
                except ValueError:
                    pass

        # Start from the last occurrence or the original task creation date
        start_date = recurring_task.created_at or datetime.utcnow()
        if recurring_task.last_occurrence_date:
            start_date = recurring_task.last_occurrence_date
        else:
            # If this is the first recurrence, we start from now
            start_date = datetime.utcnow()

        # Create new occurrences
        occurrence_count = 0
        current_date = start_date

        while True:
            # Calculate next occurrence based on frequency
            if frequency == 'daily':
                current_date = current_date + timedelta(days=interval)
            elif frequency == 'weekly':
                current_date = current_date + timedelta(weeks=interval)
            elif frequency == 'monthly':
                # This is a simplified approach - in a real system, you'd want to handle month boundaries properly
                try:
                    current_date = current_date.replace(month=current_date.month + interval)
                except ValueError:
                    # Handle month overflow (e.g. Jan 31 + 1 month)
                    if current_date.month + interval > 12:
                        current_date = current_date.replace(
                            month=((current_date.month + interval - 1) % 12) + 1,
                            year=current_date.year + ((current_date.month + interval - 1) // 12)
                        )
                    else:
                        current_date = current_date.replace(month=current_date.month + interval)
            elif frequency == 'yearly':
                current_date = current_date.replace(year=current_date.year + interval)
            else:
                # Default to daily if frequency is not recognized
                current_date = current_date + timedelta(days=interval)

            # Check if we've exceeded the until date or count limit
            if until_date and current_date > until_date:
                break
            if count and occurrence_count >= count:
                break

            # Create new task occurrence
            new_task = Task(
                title=recurring_task.title,
                description=recurring_task.description,
                is_completed=False,  # New occurrences start as incomplete
                priority=recurring_task.priority,
                due_date=current_date,
                user_id=recurring_task.user_id,
                parent_task_id=recurring_task.id,  # Link to the original recurring task
                recurrence_rule=recurring_task.recurrence_rule,
                created_at=datetime.utcnow()
            )

            self.session.add(new_task)
            new_tasks.append(new_task)

            occurrence_count += 1

            # Limit to avoid infinite loops
            if occurrence_count >= 100:  # Reasonable limit
                break

        # Update the last occurrence date on the original task
        # Only update if we created new tasks
        if new_tasks:
            recurring_task.last_occurrence_date = current_date
            self.session.add(recurring_task)

        return new_tasks

    def is_recurring_task_completed(self, recurring_task: Task) -> bool:
        """
        Checks if a recurring task has reached its end condition (count or until date).
        """
        if not recurring_task.recurrence_rule:
            return True  # Non-recurring task is not "completed" in terms of recurrence

        # Parse the recurrence rule
        recurrence_parts = recurring_task.recurrence_rule.split(';')
        rule_dict = {}
        for part in recurrence_parts:
            if '=' in part:
                key, value = part.split('=', 1)
                rule_dict[key] = value

        count = int(rule_dict.get('COUNT', '0')) if 'COUNT' in rule_dict else None
        until_date_str = rule_dict.get('UNTIL')

        until_date = None
        if until_date_str:
            try:
                until_date = datetime.fromisoformat(until_date_str.replace('Z', '+00:00'))
            except ValueError:
                # If parsing fails, try other formats
                try:
                    until_date = datetime.strptime(until_date_str, '%Y%m%dT%H%M%S')
                except ValueError:
                    pass

        # Check if we've reached the count limit
        if count is not None and recurring_task.last_occurrence_date:
            # Count how many child tasks exist for this recurring task
            child_tasks_query = select(Task).where(Task.parent_task_id == recurring_task.id)
            child_tasks = self.session.exec(child_tasks_query).all()
            if len(child_tasks) >= count:
                return True

        # Check if we've passed the until date
        if until_date and datetime.utcnow() > until_date:
            return True

        return False

    def process_recurring_tasks(self) -> List[Task]:
        """
        Process all recurring tasks and create new occurrences as needed.
        This method would typically be called by a scheduled job.
        """
        # Get all recurring tasks (tasks with a recurrence_rule)
        recurring_tasks_query = select(Task).where(Task.recurrence_rule.is_not(None))
        recurring_tasks = self.session.exec(recurring_tasks_query).all()

        all_new_tasks = []
        for task in recurring_tasks:
            new_occurrences = self.create_next_occurrences(task)
            all_new_tasks.extend(new_occurrences)

        # Commit all changes
        self.session.commit()

        return all_new_tasks

    def create_recurring_task_rule(
        self,
        frequency: str,
        interval: int = 1,
        count: Optional[int] = None,
        until: Optional[datetime] = None
    ) -> str:
        """
        Creates a recurrence rule string in a standard format.
        """
        rule_parts = [f"FREQ={frequency.upper()}", f"INTERVAL={interval}"]

        if count:
            rule_parts.append(f"COUNT={count}")
        elif until:
            # Format as YYYYMMDDTHHMMSSZ (ISO 8601 format)
            until_str = until.strftime('%Y%m%dT%H%M%S') + 'Z'
            rule_parts.append(f"UNTIL={until_str}")

        return ';'.join(rule_parts)