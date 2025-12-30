'use client';

import React, { useState } from 'react';
import TaskForm from '@/components/tasks/TaskForm';
import { Task } from '@/types/task';

const TaskFormDemoPage = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [showForm, setShowForm] = useState(false);

  const handleTaskSubmit = async (data: any) => {
    console.log('Task submitted:', data);

    if (editingTask) {
      // Update existing task
      const updatedTasks = tasks.map(task =>
        task.id === editingTask.id ? { ...task, ...data, id: editingTask.id, updated_at: new Date().toISOString() } : task
      );
      setTasks(updatedTasks);
      setEditingTask(null);
    } else {
      // Create new task
      const newTask: Task = {
        id: `task-${Date.now()}`,
        user_id: 'demo-user',
        title: data.title,
        description: data.description,
        is_completed: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        priority: data.priority,
        due_date: data.due_date,
        tags: data.tags,
      };
      setTasks([...tasks, newTask]);
    }

    setShowForm(false);
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setShowForm(true);
  };

  const handleCancel = () => {
    setEditingTask(null);
    setShowForm(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 py-12 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Task Form Demo
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            Demo of the TaskForm component with Vanish Input and react-hook-form
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 mb-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              {showForm ? (editingTask ? 'Edit Task' : 'Create New Task') : 'Tasks'}
            </h2>
            {!showForm && (
              <button
                onClick={() => {
                  setEditingTask(null);
                  setShowForm(true);
                }}
                className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all duration-200 shadow-md"
              >
                Add Task
              </button>
            )}
          </div>

          {showForm ? (
            <TaskForm
              task={editingTask || undefined}
              onSubmit={handleTaskSubmit}
              onCancel={handleCancel}
            />
          ) : (
            <div className="space-y-4">
              {tasks.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-gray-500 dark:text-gray-400">
                    No tasks yet. Create your first task!
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {tasks.map((task) => (
                    <div
                      key={task.id}
                      className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-semibold text-gray-900 dark:text-white">{task.title}</h3>
                          {task.description && (
                            <p className="text-gray-600 dark:text-gray-400 mt-1">{task.description}</p>
                          )}
                          <div className="flex items-center gap-4 mt-2 text-sm">
                            {task.priority && (
                              <span className={`px-2 py-1 rounded-full text-xs ${
                                task.priority === 'high' ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400' :
                                task.priority === 'medium' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400' :
                                'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                              }`}>
                                {task.priority}
                              </span>
                            )}
                            {task.due_date && (
                              <span className="text-gray-500 dark:text-gray-400">
                                Due: {new Date(task.due_date).toLocaleDateString()}
                              </span>
                            )}
                            {task.tags && (
                              <span className="text-gray-500 dark:text-gray-400">
                                Tags: {task.tags}
                              </span>
                            )}
                          </div>
                        </div>
                        <button
                          onClick={() => handleEditTask(task)}
                          className="px-3 py-1 text-sm bg-blue-100 hover:bg-blue-200 text-blue-800 rounded-lg transition-colors duration-200 dark:bg-blue-900/30 dark:hover:bg-blue-800/50 dark:text-blue-400"
                        >
                          Edit
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TaskFormDemoPage;