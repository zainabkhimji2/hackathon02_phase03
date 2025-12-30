'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Task } from '@/types/task';
import { TaskStatus, TaskPriority, SortOption } from '@/hooks/useTaskFilterSort';
import TaskList from '@/components/tasks/TaskList';
import TaskFilter from '@/components/tasks/TaskFilter';
import SearchBar from '@/components/tasks/SearchBar';
import { useTaskFilterSort } from '@/hooks/useTaskFilterSort';
import { api } from '@/lib/api';
import { FloatingButton } from '@/components/ui';
import BackgroundBeams from '@/components/ui/BackgroundBeams';
import ViewToggle from '@/components/ui/ViewToggle';

const TasksPage: React.FC = () => {
  const router = useRouter();
  const { isAuthenticated, token, loading: authLoading, user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');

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

  // Redirect to signin if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/auth/signin');
    }
  }, [authLoading, isAuthenticated, router]);

  // Fetch tasks from API
  useEffect(() => {
    const fetchTasks = async () => {
      if (!token || !isAuthenticated) return;

      try {
        setLoading(true);
        // Invalidate cache first to ensure we get fresh data when switching from chat view
        api.invalidateCache('/tasks');
        const fetchedTasks = await api.getTasks(token);
        setTasks(fetchedTasks);
        setError(null);
      } catch (err: any) {
        console.error('Failed to fetch tasks:', err);
        // If 401, redirect to signin
        if (err?.status === 401) {
          router.push('/auth/signin');
          return;
        }
        setError('Failed to load tasks.');
      } finally {
        setLoading(false);
      }
    };

    fetchTasks();
  }, [token, isAuthenticated, router]);

  // Handle task creation
  const handleCreateTask = async (taskData: any) => {
    if (!token) return;

    try {
      const newTask = await api.createTask(
        {
          ...taskData,
          is_completed: false,
        },
        token
      );
      setTasks(prev => [...prev, newTask]);
      setShowTaskForm(false);
    } catch (err) {
      console.error('Failed to create task:', err);
      alert('Failed to create task');
    }
  };

  // Handle task update
  const handleUpdateTask = async (taskData: any) => {
    if (!editingTask || !token) return;

    try {
      const updatedTask = await api.updateTask(
        editingTask.id,
        taskData,
        token
      );
      setTasks(prev => prev.map(t => t.id === updatedTask.id ? updatedTask : t));
      setEditingTask(null);
      setShowTaskForm(false);
    } catch (err) {
      console.error('Failed to update task:', err);
      alert('Failed to update task');
    }
  };

  // Handle task completion toggle
  const handleToggleComplete = async (taskId: string, completed: boolean) => {
    if (!token) return;

    try {
      const updatedTask = await api.toggleTaskCompletion(
        taskId,
        completed,
        token
      );
      setTasks(prev => prev.map(t => t.id === taskId ? updatedTask : t));
    } catch (err) {
      console.error('Failed to update task status:', err);
      alert('Failed to update task status');
    }
  };

  // Handle edit task
  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setShowTaskForm(true);
  };

  // Handle task deletion
  const handleDeleteTask = async (taskId: string) => {
    if (!token) return;

    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await api.deleteTask(taskId, token);
        setTasks(prev => prev.filter(t => t.id !== taskId));
      } catch (err) {
        console.error('Failed to delete task:', err);
        alert('Failed to delete task');
      }
    }
  };

  // Show loading state while checking auth
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg text-gray-600">Loading...</div>
      </div>
    );
  }

  // Don't render if not authenticated (will redirect)
  if (!isAuthenticated) {
    return null;
  }

  return (
    <BackgroundBeams className="min-h-screen">
      <div className="container mx-auto px-4 py-8">
        {/* Breadcrumb Navigation and View Toggle */}
        <nav className="mb-8 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center text-blue-600 dark:text-blue-400 hover:underline"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
            Back to Dashboard
          </Link>
          <ViewToggle />
        </nav>

        {/* Header Section */}
        <header className="mb-12 text-center">
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
            Learning Tasks
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Manage your learning tasks and track progress in Physical AI & Humanoid Robotics
          </p>
        </header>

        {/* Task Management Section */}
        <section className="mb-12">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">My Tasks</h2>

            <div className="text-sm text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-3 py-2 rounded-lg">
              Total: {tasks.length} | Active: {tasks.filter(t => !t.is_completed).length} | Completed: {tasks.filter(t => t.is_completed).length}
            </div>
          </div>

          {/* Search Bar */}
          <div className="mb-6">
            <SearchBar
              onSearch={setSearchQuery}
              placeholder="Search tasks by title, description, or tags..."
            />
          </div>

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
            searchQuery={searchQuery}
            emptyState={
              <div className="text-center py-12">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-100 dark:bg-blue-900/30 mb-4">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">No tasks found</h3>
                <p className="text-gray-600 dark:text-gray-400 max-w-md mx-auto">
                  {filters.status !== 'all' || filters.priority !== 'all' || filters.tags.length > 0 || searchQuery
                    ? searchQuery
                      ? `No tasks match "${searchQuery}". Try adjusting your search or filters.`
                      : 'Try adjusting your filters to see more tasks.'
                    : 'Get started by creating your first learning task.'}
                </p>
              </div>
            }
            className="mb-8"
          />
        </section>
        <FloatingButton
          onTaskSubmit={handleCreateTask}
          loading={loading}
        />
      </div>
    </BackgroundBeams>
  );
};

export default TasksPage;