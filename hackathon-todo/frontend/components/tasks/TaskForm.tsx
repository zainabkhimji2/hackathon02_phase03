'use client';

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import TaskTitleInput from '@/components/ui/TaskTitleInput';
import { Task } from '@/types/task';
import PrioritySelector from './PrioritySelector';
import TagManager from './TagManager';
import { format } from 'date-fns';

// Define the schema for validation
const taskSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title must be less than 200 characters'),
  description: z.string().max(1000, 'Description must be less than 1000 characters').optional().or(z.literal('')),
  priority: z.enum(['low', 'medium', 'high'], {
    required_error: 'Priority is required',
  }),
  due_date: z.string().optional(),
  tags: z.array(z.string()).optional(),
});

type TaskFormValues = z.infer<typeof taskSchema>;

interface TaskFormProps {
  task?: Task;
  onSubmit: (data: TaskFormValues) => void;
  onCancel?: () => void;
  loading?: boolean;
  className?: string;
}

const TaskForm: React.FC<TaskFormProps> = ({
  task,
  onSubmit,
  onCancel,
  loading = false,
  className = ''
}) => {
  // Parse tags from string to array
  const parseTags = (tags?: string | string[]): string[] => {
    if (!tags) return [];
    if (Array.isArray(tags)) return tags;
    return tags.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0);
  };

  const [tags, setTags] = React.useState<string[]>(parseTags(task?.tags));

  // Format date for input (YYYY-MM-DD)
  const formatDateForInput = (date?: string): string => {
    if (!date) return '';
    try {
      const d = new Date(date);
      return d.toISOString().split('T')[0];
    } catch {
      return '';
    }
  };

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
    getValues
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: task?.title || '',
      description: task?.description || '',
      priority: task?.priority || 'medium',
      due_date: formatDateForInput(task?.due_date),
      tags: parseTags(task?.tags),
    },
  });

  // Handle form submission
  const handleFormSubmit = (data: TaskFormValues) => {
    // Convert tags array to comma-separated string for backend
    // Convert date to ISO datetime format
    const formattedData = {
      ...data,
      tags: tags.length > 0 ? tags.join(',') : undefined,
      due_date: data.due_date ? new Date(data.due_date).toISOString() : undefined,
      description: data.description || undefined, // Don't send empty string
    };
    onSubmit(formattedData);
  };

  // Handle title input change
  const handleTitleChange = (value: string) => {
    setValue('title', value);
  };

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-200 dark:border-gray-700 ${className}`}>
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
        {task ? 'Edit Task' : 'Create New Task'}
      </h2>

      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
        {/* Title Field with TaskTitleInput */}
        <div className="space-y-2">
          <label htmlFor="title" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Title *
          </label>
          <TaskTitleInput
            placeholder={["Enter task title...", "What needs to be done?"]}
            value={watch('title')}
            onChange={handleTitleChange}
            className="mb-1"
          />
          {errors.title && (
            <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.title.message}</p>
          )}
        </div>

        {/* Description Field */}
        <div className="space-y-2">
          <label htmlFor="description" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Description
          </label>
          <textarea
            id="description"
            {...register('description')}
            rows={3}
            className={`w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border ${
              errors.description ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
            } rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 dark:text-white`}
            placeholder="Add details about the task..."
          />
          {errors.description && (
            <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.description.message}</p>
          )}
        </div>

        {/* Priority Selection */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Priority *
          </label>
          <PrioritySelector
            value={watch('priority')}
            onChange={(priority) => setValue('priority', priority)}
          />
          {errors.priority && (
            <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.priority.message}</p>
          )}
        </div>

        {/* Due Date */}
        <div className="space-y-2">
          <label htmlFor="due_date" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Due Date
          </label>
          <input
            type="date"
            id="due_date"
            {...register('due_date')}
            className={`w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border ${
              errors.due_date ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
            } rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 dark:text-white`}
          />
          {errors.due_date && (
            <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.due_date.message}</p>
          )}
        </div>

        {/* Tags Field */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Tags
          </label>
          <TagManager
            tags={tags}
            onTagsChange={setTags}
            placeholder="Add tags (press Enter or comma to add)..."
          />
        </div>

        {/* Form Actions */}
        <div className="flex justify-end space-x-3 pt-4">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              disabled={loading}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 hover:bg-gray-300 rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed dark:text-gray-300 dark:bg-gray-600 dark:hover:bg-gray-500"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2 text-sm font-medium text-white bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
          >
            {loading ? 'Saving...' : task ? 'Update Task' : 'Create Task'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default TaskForm;