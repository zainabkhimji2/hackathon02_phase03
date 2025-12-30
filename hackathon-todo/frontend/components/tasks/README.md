# TaskForm Component

A comprehensive task creation and editing form with Vanish Input, react-hook-form, and zod validation.

## Features

- **Vanish Input**: Custom animated input for task titles with placeholder cycling
- **Form Validation**: Using zod for schema validation and react-hook-form for form management
- **Priority Selection**: Visual priority selection with color coding
- **Task Fields**: Title, description, priority, due date, and tags
- **API Integration**: Ready-to-use API functions for task CRUD operations
- **Responsive Design**: Works on all device sizes

## Props

| Prop | Type | Required | Description |
|------|------|----------|-------------|
| task | `Task` | No | Task object for editing mode |
| onSubmit | `(data: TaskFormValues) => void` | Yes | Callback function when form is submitted |
| onCancel | `() => void` | No | Callback function when cancel button is clicked |
| loading | `boolean` | No | Shows loading state during API calls |
| className | `string` | No | Additional CSS classes to apply |

## Usage

```tsx
import TaskForm from '@/components/tasks/TaskForm';
import { Task } from '@/types/task';

const MyComponent = () => {
  const handleSubmit = (data) => {
    console.log('Task submitted:', data);
    // Handle form submission
  };

  const handleCancel = () => {
    console.log('Form cancelled');
    // Handle cancel action
  };

  return (
    <TaskForm
      task={existingTask} // Optional - pass for editing mode
      onSubmit={handleSubmit}
      onCancel={handleCancel}
      loading={false}
    />
  );
};
```

## Validation Schema

The form uses the following zod validation schema:

```ts
const taskSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title must be less than 200 characters'),
  description: z.string().max(1000, 'Description must be less than 1000 characters').optional().or(z.literal('')),
  priority: z.enum(['low', 'medium', 'high'], {
    required_error: 'Priority is required',
  }),
  due_date: z.string().optional(),
  tags: z.string().optional(),
});
```

## API Integration

The component works with the API client in `lib/api.ts` which includes:

- `getTasks(userId, token)` - Get all tasks for a user
- `createTask(userId, taskData, token)` - Create a new task
- `updateTask(userId, taskId, taskData, token)` - Update an existing task
- `deleteTask(userId, taskId, token)` - Delete a task
- `toggleTaskCompletion(userId, taskId, completed, token)` - Toggle task completion

## Dependencies

- `react-hook-form` - Form management
- `zod` - Schema validation
- `@hookform/resolvers` - Integration between react-hook-form and zod
- `framer-motion` - Animations
- `date-fns` - Date formatting utilities

## Styling

The component uses Tailwind CSS classes and follows the project's design system with:

- Gradient buttons
- Dark mode support
- Responsive layout
- Animated elements
- Accessible form elements