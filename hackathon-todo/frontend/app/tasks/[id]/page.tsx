'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Task } from '@/types/task';
import TaskForm from '@/components/tasks/TaskForm';
import { api } from '@/lib/api';
import BackgroundBeams from '@/components/ui/BackgroundBeams';

const TaskDetailPage: React.FC = () => {
  const { id } = useParams();
  const router = useRouter();
  const taskId = Array.isArray(id) ? id[0] : id || '';
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [currentUser, setCurrentUser] = useState<string>('user-123'); // In real app, this would come from auth

  // Fetch task from API
  useEffect(() => {
    const fetchTask = async () => {
      try {
        setLoading(true);
        // In a real app, we would get the current user ID from auth context
        // For now, we'll use the sample data approach from the home page
        const sampleTasks: Task[] = [
          {
            id: 'task-1',
            user_id: 'user-123',
            title: 'Learn Kinematics Fundamentals',
            description: 'Study forward and inverse kinematics for humanoid robots',
            is_completed: false,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            priority: 'high',
            due_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          },
          {
            id: 'task-2',
            user_id: 'user-123',
            title: 'Implement PID Controller',
            description: 'Create a PID controller for robot joint control',
            is_completed: false,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            priority: 'medium',
            due_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
          },
          {
            id: 'task-3',
            user_id: 'user-123',
            title: 'Research SLAM Algorithms',
            description: 'Compare different SLAM approaches for navigation',
            is_completed: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            priority: 'high',
            due_date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          },
          {
            id: 'task-4',
            user_id: 'user-123',
            title: 'Design Robot Motion Planner',
            description: 'Plan trajectories for humanoid walking patterns',
            is_completed: false,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            priority: 'low',
            due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
          },
        ];

        // Find the task with the matching ID
        const foundTask = sampleTasks.find(t => t.id === taskId);

        if (foundTask) {
          setTask(foundTask);
        } else {
          // Try to fetch from API as fallback
          const fetchedTask = await api.getTasks('mock-token').then(tasks =>
            tasks.find(t => t.id === taskId)
          );

          if (fetchedTask) {
            setTask(fetchedTask);
          } else {
            setError('Task not found');
          }
        }
      } catch (err) {
        console.error('Failed to fetch task:', err);
        setError('Failed to load task details');

        // Try to find in sample data as fallback
        const sampleTasks: Task[] = [
          {
            id: 'task-1',
            user_id: 'user-123',
            title: 'Learn Kinematics Fundamentals',
            description: 'Study forward and inverse kinematics for humanoid robots',
            is_completed: false,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            priority: 'high',
            due_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          },
          {
            id: 'task-2',
            user_id: 'user-123',
            title: 'Implement PID Controller',
            description: 'Create a PID controller for robot joint control',
            is_completed: false,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            priority: 'medium',
            due_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
          },
          {
            id: 'task-3',
            user_id: 'user-123',
            title: 'Research SLAM Algorithms',
            description: 'Compare different SLAM approaches for navigation',
            is_completed: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            priority: 'high',
            due_date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          },
          {
            id: 'task-4',
            user_id: 'user-123',
            title: 'Design Robot Motion Planner',
            description: 'Plan trajectories for humanoid walking patterns',
            is_completed: false,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            priority: 'low',
            due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
          },
        ];

        const foundTask = sampleTasks.find(t => t.id === taskId);
        if (foundTask) {
          setTask(foundTask);
        }
      } finally {
        setLoading(false);
      }
    };

    if (taskId) {
      fetchTask();
    } else {
      setError('Invalid task ID');
      setLoading(false);
    }
  }, [taskId, currentUser]);

  const handleUpdateTask = async (taskData: any) => {
    if (!task) return;

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        alert('Please log in to update tasks');
        return;
      }
      const updatedTask = await api.updateTask(
        task.id,
        taskData,
        token
      );
      setTask(updatedTask);
      setIsEditing(false);
    } catch (err) {
      console.error('Failed to update task:', err);
      alert('Failed to update task');
    }
  };

  const handleDeleteTask = async () => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          alert('Please log in to delete tasks');
          return;
        }
        await api.deleteTask(taskId, token);
        router.push('/tasks'); // Redirect back to tasks list
      } catch (err) {
        console.error('Failed to delete task:', err);
        alert('Failed to delete task');
      }
    }
  };

  const handleToggleComplete = async () => {
    if (!task) return;

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        alert('Please log in to update tasks');
        return;
      }
      const updatedTask = await api.toggleTaskCompletion(
        task.id,
        !task.is_completed,
        token
      );
      setTask(updatedTask);
    } catch (err) {
      console.error('Failed to update task status:', err);
      alert('Failed to update task status');
    }
  };

  if (loading) {
    return (
      <BackgroundBeams className="min-h-screen">
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-3xl mx-auto">
            <div className="animate-pulse">
              {/* Header Section */}
              <header className="mb-8">
                <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/3 mb-2"></div>
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/4"></div>
              </header>

              {/* Breadcrumb Navigation */}
              <nav className="mb-8">
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
              </nav>

              {/* Task Card Skeleton */}
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden border border-gray-200 dark:border-gray-700">
                <div className="p-6 border-b bg-gray-50 dark:bg-gray-700/20">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-5 h-5 rounded border-2 bg-gray-200 dark:bg-gray-600"></div>
                        <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
                      </div>
                      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mt-2"></div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded-full w-20"></div>
                    </div>
                  </div>
                </div>

                <div className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <div>
                      <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/3 mb-2"></div>
                      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-2/3"></div>
                    </div>
                    <div>
                      <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/3 mb-2"></div>
                      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-2/3"></div>
                    </div>
                    <div>
                      <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/3 mb-2"></div>
                      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-2/3"></div>
                    </div>
                    <div>
                      <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/3 mb-2"></div>
                      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-2/3"></div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                    <div className="h-10 bg-gray-200 dark:bg-gray-700 rounded-lg w-24"></div>
                    <div className="h-10 bg-gray-200 dark:bg-gray-700 rounded-lg w-24"></div>
                    <div className="h-10 bg-gray-200 dark:bg-gray-700 rounded-lg w-24"></div>
                    <div className="h-10 bg-gray-200 dark:bg-gray-700 rounded-lg w-24"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </BackgroundBeams>
    );
  }

  if (error) {
    return (
      <BackgroundBeams className="min-h-screen">
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-3xl mx-auto">
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6 text-red-700 dark:text-red-300">
              <h2 className="text-xl font-semibold mb-2">Error Loading Task</h2>
              <p>{error}</p>
              <Link
                href="/tasks"
                className="mt-4 inline-block bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
              >
                Back to Tasks
              </Link>
            </div>
          </div>
        </div>
      </BackgroundBeams>
    );
  }

  if (!task) {
    return (
      <BackgroundBeams className="min-h-screen">
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-3xl mx-auto">
            <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-6 text-yellow-700 dark:text-yellow-300">
              <h2 className="text-xl font-semibold mb-2">Task Not Found</h2>
              <p>The task with ID {taskId} could not be found.</p>
              <Link
                href="/tasks"
                className="mt-4 inline-block bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
              >
                Back to Tasks
              </Link>
            </div>
          </div>
        </div>
      </BackgroundBeams>
    );
  }

  return (
    <BackgroundBeams className="min-h-screen">
      <div className="container mx-auto px-4 py-8">
        {/* Header Section */}
        <header className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
            Task Details
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            View and manage your learning task
          </p>
        </header>

        {/* Breadcrumb Navigation */}
        <nav className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center text-blue-600 dark:text-blue-400 hover:underline mr-4"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
            Dashboard
          </Link>
          <span className="text-gray-400 dark:text-gray-500">/</span>
          <Link
            href="/tasks"
            className="inline-flex items-center text-blue-600 dark:text-blue-400 hover:underline ml-4"
          >
            Tasks
          </Link>
          <span className="text-gray-400 dark:text-gray-500">/</span>
          <span className="ml-4 text-gray-500 dark:text-gray-400">Task #{task.id}</span>
        </nav>

        <div className="max-w-3xl mx-auto">
          {isEditing ? (
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Edit Task</h2>
              <TaskForm
                task={task}
                onSubmit={handleUpdateTask}
                onCancel={() => setIsEditing(false)}
                className="w-full"
              />
            </div>
          ) : (
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden border border-gray-200 dark:border-gray-700">
              {/* Task Header */}
              <div className={`p-6 border-b ${
                task.is_completed
                  ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
                  : task.priority === 'high'
                    ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
                    : task.priority === 'medium'
                      ? 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800'
                      : 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800'
              }`}>
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <button
                        onClick={handleToggleComplete}
                        className={`flex-shrink-0 w-5 h-5 rounded border-2 flex items-center justify-center ${
                          task.is_completed
                            ? 'bg-green-500 border-green-500 text-white'
                            : 'border-gray-300 dark:border-gray-600'
                        }`}
                      >
                        {task.is_completed && (
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        )}
                      </button>
                      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{task.title}</h2>
                    </div>

                    {task.description && (
                      <p className="text-gray-600 dark:text-gray-300 mt-2">{task.description}</p>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      task.is_completed
                        ? 'bg-green-100 text-green-800 dark:bg-green-800/30 dark:text-green-300'
                        : task.priority === 'high'
                          ? 'bg-red-100 text-red-800 dark:bg-red-800/30 dark:text-red-300'
                          : task.priority === 'medium'
                            ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-800/30 dark:text-yellow-300'
                            : 'bg-blue-100 text-blue-800 dark:bg-blue-800/30 dark:text-blue-300'
                    }`}>
                      {task.is_completed ? 'Completed' : 'Active'} • {task.priority?.toUpperCase()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Task Details */}
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">Created</h3>
                    <p className="text-gray-900 dark:text-white">
                      {new Date(task.created_at).toLocaleDateString()} at {new Date(task.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>

                  <div>
                    <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">Last Updated</h3>
                    <p className="text-gray-900 dark:text-white">
                      {new Date(task.updated_at).toLocaleDateString()} at {new Date(task.updated_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>

                  {task.due_date && (
                    <>
                      <div>
                        <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">Due Date</h3>
                        <p className="text-gray-900 dark:text-white">
                          {new Date(task.due_date).toLocaleDateString()} at {new Date(task.due_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>

                      <div>
                        <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">Days Remaining</h3>
                        <p className={`text-gray-900 dark:text-white ${
                          task.is_completed
                            ? 'text-green-600 dark:text-green-400'
                            : new Date(task.due_date) < new Date()
                              ? 'text-red-600 dark:text-red-400'
                              : 'text-blue-600 dark:text-blue-400'
                        }`}>
                          {task.is_completed
                            ? 'Completed'
                            : new Date(task.due_date) < new Date()
                              ? `${Math.abs(Math.floor((new Date(task.due_date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)))} days overdue`
                              : `${Math.floor((new Date(task.due_date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))} days remaining`
                          }
                        </p>
                      </div>
                    </>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                  <button
                    onClick={() => setIsEditing(true)}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                    Edit Task
                  </button>

                  <button
                    onClick={handleToggleComplete}
                    className={`px-4 py-2 rounded-lg transition-colors flex items-center ${
                      task.is_completed
                        ? 'bg-yellow-600 hover:bg-yellow-700 text-white'
                        : 'bg-green-600 hover:bg-green-700 text-white'
                    }`}
                  >
                    {task.is_completed ? (
                      <>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Mark Incomplete
                      </>
                    ) : (
                      <>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        Mark Complete
                      </>
                    )}
                  </button>

                  <button
                    onClick={handleDeleteTask}
                    className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors flex items-center"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                    Delete Task
                  </button>

                  <Link
                    href="/tasks"
                    className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors flex items-center"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                    Back to Tasks
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </BackgroundBeams>
  );
};

export default TaskDetailPage;