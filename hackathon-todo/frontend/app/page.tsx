'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Task } from '@/types/task';
import TaskList from '@/components/tasks/TaskList';
import TaskForm from '@/components/tasks/TaskForm';
import TaskFilter from '@/components/tasks/TaskFilter';
import BackgroundBeams from '@/components/ui/BackgroundBeams';
import { TaskStatus, TaskPriority, SortOption } from '@/hooks/useTaskFilterSort';
import { useTaskFilterSort } from '@/hooks/useTaskFilterSort';
import { api } from '@/lib/api';
import { FloatingButton } from '@/components/ui';

const Home: React.FC = () => {
  const router = useRouter();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  // Initialize filter and sort hooks
  const {
    filteredAndSortedTasks,
    filters,
    setFilters
  } = useTaskFilterSort({
    initialTasks: tasks,
    initialStatus: 'all',
    initialPriority: 'all',
    initialTags: [],
    initialSort: 'newest'
  });

  // Redirect authenticated users to tasks page
  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      router.push('/tasks');
    }
  }, [isAuthenticated, authLoading, router]);

  // Fetch tasks for unauthenticated users (using sample data)
  useEffect(() => {
    if (!isAuthenticated && !authLoading) {
      const fetchTasks = async () => {
        try {
          setLoading(true);
          setError(null);

          // Sample data for demo purposes (when not authenticated)
          setTasks([
            {
              id: '1',
              user_id: 'demo-user',
              title: 'Complete project proposal',
              description: 'Finish writing the project proposal document and submit to manager',
              is_completed: false,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
              priority: 'high' as const,
              due_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
              tags: 'work,important',
            },
            {
              id: '2',
              user_id: 'demo-user',
              title: 'Buy groceries',
              description: 'Purchase weekly groceries including fruits, vegetables, and milk',
              is_completed: false,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
              priority: 'medium' as const,
              due_date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
              tags: 'personal,shopping',
            },
            {
              id: '3',
              user_id: 'demo-user',
              title: 'Schedule dentist appointment',
              description: 'Call the dentist to schedule a checkup for next month',
              is_completed: true,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
              priority: 'low' as const,
              due_date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
              tags: 'personal,health',
            },
            {
              id: '4',
              user_id: 'demo-user',
              title: 'Prepare presentation',
              description: 'Create slides for the quarterly presentation to stakeholders',
              is_completed: false,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
              priority: 'high' as const,
              due_date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
              tags: 'work,presentation',
            },
            {
              id: '5',
              user_id: 'demo-user',
              title: 'Exercise',
              description: 'Go for a 30-minute run in the morning',
              is_completed: false,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
              priority: 'medium' as const,
              due_date: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
              tags: 'health,fitness',
            },
          ]);
        } catch (err: any) {
          console.error('Failed to load demo tasks:', err);
          setError('Failed to load tasks.');
        } finally {
          setLoading(false);
        }
      };

      fetchTasks();
    }
  }, [isAuthenticated, authLoading]);

  // Handle task creation (only for demo when not authenticated)
  const handleCreateTask = async (taskData: any) => {
    if (isAuthenticated) {
      // If authenticated, redirect to tasks page
      router.push('/tasks');
      return;
    }

    try {
      const newTask = {
        ...taskData,
        id: `demo-${Date.now()}`,
        user_id: 'demo-user',
        is_completed: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      setTasks(prev => [...prev, newTask]);
      setShowTaskForm(false);
    } catch (err) {
      console.error('Failed to create task:', err);
      alert('Failed to create task');
    }
  };

  // Handle task update (only for demo when not authenticated)
  const handleUpdateTask = async (taskData: any) => {
    if (!editingTask || isAuthenticated) return;

    try {
      setTasks(prev => prev.map(t => t.id === editingTask.id ? { ...t, ...taskData } : t));
      setEditingTask(null);
      setShowTaskForm(false);
    } catch (err) {
      console.error('Failed to update task:', err);
      alert('Failed to update task');
    }
  };

  // Handle task completion toggle (only for demo when not authenticated)
  const handleToggleComplete = async (taskId: string, completed: boolean) => {
    if (isAuthenticated) {
      // If authenticated, redirect to tasks page
      router.push('/tasks');
      return;
    }

    try {
      setTasks(prev => prev.map(t => t.id === taskId ? { ...t, is_completed: completed } : t));
    } catch (err) {
      console.error('Failed to update task status:', err);
      alert('Failed to update task status');
    }
  };

  // Handle edit task
  const handleEditTask = (task: Task) => {
    if (isAuthenticated) {
      // If authenticated, redirect to tasks page
      router.push('/tasks');
      return;
    }
    setEditingTask(task);
    setShowTaskForm(true);
  };

  // Handle task deletion (only for demo when not authenticated)
  const handleDeleteTask = async (taskId: string) => {
    if (isAuthenticated) {
      // If authenticated, redirect to tasks page
      router.push('/tasks');
      return;
    }

    if (window.confirm('Are you sure you want to delete this task?')) {
      setTasks(prev => prev.filter(t => t.id !== taskId));
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg text-gray-600">Loading...</div>
      </div>
    );
  }

  if (isAuthenticated) {
    // If user is authenticated, redirect will happen via useEffect
    return null;
  }

  return (
    <BackgroundBeams className="min-h-screen">
      <div className="container mx-auto px-4 py-8">
        {/* Header Section */}
        <header className="mb-12 text-center">
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
            Todo Manager
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Manage your tasks efficiently and boost your productivity
          </p>
        </header>

        {/* Navigation Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          <Link
            href="/tasks"
            className="group rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 transition-all hover:shadow-lg hover:border-blue-300 dark:hover:border-blue-500"
          >
            <div className="flex items-center mb-3">
              <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center mr-3">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-blue-600 dark:text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Tasks</h2>
            </div>
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              Manage your tasks and track progress.
            </p>
          </Link>

          <Link
            href="/auth/signin"
            className="group rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 transition-all hover:shadow-lg hover:border-blue-300 dark:hover:border-blue-500"
          >
            <div className="flex items-center mb-3">
              <div className="w-10 h-10 rounded-lg bg-orange-100 dark:bg-orange-900/50 flex items-center justify-center mr-3">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-orange-600 dark:text-orange-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Account</h2>
            </div>
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              Sign in to access your tasks.
            </p>
          </Link>

          <Link
            href="/profile"
            className="group rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 transition-all hover:shadow-lg hover:border-blue-300 dark:hover:border-blue-500"
          >
            <div className="flex items-center mb-3">
              <div className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-900/50 flex items-center justify-center mr-3">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-600 dark:text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Profile</h2>
            </div>
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              Manage your account and preferences.
            </p>
          </Link>
        </div>

        {/* Task Management Section */}
        <section className="mb-12">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Learning Tasks</h2>

            <div className="text-sm text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-3 py-2 rounded-lg">
              Total: {tasks.length} | Active: {tasks.filter(t => !t.is_completed).length} | Completed: {tasks.filter(t => t.is_completed).length}
            </div>
          </div>

          {/* Task Form */}
          {showTaskForm && (
            <div className="mb-8">
              <TaskForm
                task={editingTask || undefined}
                onSubmit={editingTask ? handleUpdateTask : handleCreateTask}
                onCancel={() => {
                  setShowTaskForm(false);
                  setEditingTask(null);
                }}
                className="w-full max-w-3xl mx-auto"
              />
            </div>
          )}

          {/* Filter Controls */}
          <TaskFilter
            status={filters.status}
            priority={filters.priority}
            tags={filters.tags}
            sort={filters.sort}
            onStatusChange={setFilters.setStatus}
            onPriorityChange={setFilters.setPriority}
            onTagChange={setFilters.setTags}
            onSortChange={setFilters.setSort}
            availableTags={Array.from(new Set(tasks.flatMap(task => task.tags || [])))}
            className="mb-6"
          />

          {/* Task List */}
          {error && (
            <div className="mb-6 p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg text-yellow-700 dark:text-yellow-300">
              {error}
            </div>
          )}

          <TaskList
            tasks={filteredAndSortedTasks}
            onToggleComplete={handleToggleComplete}
            onEdit={handleEditTask}
            onDelete={handleDeleteTask}
            loading={loading}
            emptyState={
              <div className="text-center py-12">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-100 dark:bg-blue-900/30 mb-4">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">No tasks found</h3>
                <p className="text-gray-600 dark:text-gray-400 max-w-md mx-auto">
                  {filters.status !== 'all' || filters.priority !== 'all' || filters.tags.length > 0
                    ? 'Try adjusting your filters to see more tasks.'
                    : 'Get started by creating your first learning task.'}
                </p>
              </div>
            }
            className="mb-8"
          />
        </section>

        {/* Tips Section */}
        <section className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Productivity Tips</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
              <h4 className="font-medium text-gray-900 dark:text-white mb-2">Prioritize Tasks</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400">Focus on high-priority tasks first to maximize productivity</p>
            </div>
            <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
              <h4 className="font-medium text-gray-900 dark:text-white mb-2">Set Deadlines</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400">Establish clear deadlines to stay on track with your goals</p>
            </div>
            <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
              <h4 className="font-medium text-gray-900 dark:text-white mb-2">Review Regularly</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400">Regularly review and update your tasks for better planning</p>
            </div>
          </div>
        </section>
      </div>
      <FloatingButton
        onTaskSubmit={handleCreateTask}
        loading={loading}
      />
    </BackgroundBeams>
  );
};

export default Home;