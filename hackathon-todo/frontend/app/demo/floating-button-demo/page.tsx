import React from 'react';
import { FloatingButton } from '@/components/ui';
import { z } from 'zod';

// Define the schema for validation to match TaskForm
const taskSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title must be less than 200 characters'),
  description: z.string().max(1000, 'Description must be less than 1000 characters').optional().or(z.literal('')),
  priority: z.enum(['low', 'medium', 'high']).default('medium'),
  due_date: z.string().optional(),
  tags: z.string().optional(),
});

type TaskFormValues = z.infer<typeof taskSchema>;

const FloatingButtonDemo = () => {
  const handleTaskSubmit = (data: TaskFormValues) => {
    console.log('Task submitted:', data);
    alert(`Task created: ${data.title}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">Floating Button Demo</h1>
        <p className="text-gray-600 dark:text-gray-400 mb-8">
          This demo shows the Floating Action Button component in action.
        </p>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Component Features</h2>
          <ul className="list-disc pl-6 text-gray-600 dark:text-gray-400 space-y-2">
            <li>Positioned in the bottom-right corner of the screen</li>
            <li>Animated hover and click effects using Framer Motion</li>
            <li>Plus icon that rotates on hover</li>
            <li>Opens a modal with TaskForm when clicked</li>
            <li>Responsive and accessible design</li>
            <li>Gradient background with shadow effects</li>
          </ul>
        </div>
      </div>

      <FloatingButton
        onTaskSubmit={handleTaskSubmit}
        loading={false}
      />
    </div>
  );
};

export default FloatingButtonDemo;