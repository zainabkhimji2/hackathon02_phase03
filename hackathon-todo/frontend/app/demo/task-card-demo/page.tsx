'use client';

import React from 'react';
import { TaskCard } from '@/components/tasks';
import { Task } from '@/types/task';

const TaskCardDemoPage = () => {
  // Sample tasks for demonstration
  const sampleTasks: Task[] = [
    {
      id: 'task-1',
      user_id: 'user-1',
      title: 'Complete project proposal',
      description: 'Finish writing the project proposal document and submit for review',
      is_completed: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      priority: 'high',
      due_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days from now
    },
    {
      id: 'task-2',
      user_id: 'user-1',
      title: 'Review design mockups',
      description: 'Review the new UI design mockups with the design team',
      is_completed: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      priority: 'medium',
      due_date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
    },
    {
      id: 'task-3',
      user_id: 'user-1',
      title: 'Update documentation',
      description: 'Update the API documentation with the latest changes',
      is_completed: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      priority: 'low',
      due_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(), // 14 days from now
    }
  ];

  const handleToggleComplete = (taskId: string, completed: boolean) => {
    console.log(`Task ${taskId} marked as ${completed ? 'complete' : 'incomplete'}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 py-12 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Task Card Component Demo
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Interactive 3D Task Cards with hover effects, completion toggles, and visual feedback
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {sampleTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onToggleComplete={handleToggleComplete}
            />
          ))}
        </div>

        <div className="mt-16 bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-lg border border-gray-200 dark:border-gray-700">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Features</h2>
          <ul className="space-y-2 text-gray-600 dark:text-gray-300">
            <li className="flex items-center">
              <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
              <span>3D card effects with hover animations</span>
            </li>
            <li className="flex items-center">
              <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
              <span>Interactive completion toggle</span>
            </li>
            <li className="flex items-center">
              <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
              <span>Visual feedback for completed tasks</span>
            </li>
            <li className="flex items-center">
              <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
              <span>Priority indicators</span>
            </li>
            <li className="flex items-center">
              <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
              <span>Due date display</span>
            </li>
            <li className="flex items-center">
              <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
              <span>Fully responsive design</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default TaskCardDemoPage;