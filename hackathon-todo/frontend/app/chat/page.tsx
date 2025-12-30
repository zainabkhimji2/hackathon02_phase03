'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import ChatInterface from '@/components/chat/ChatInterface';
import ViewToggle from '@/components/ui/ViewToggle';
import { motion } from 'framer-motion';
import { MessageSquare, Loader2 } from 'lucide-react';
import { api } from '@/lib/api';

export default function ChatPage() {
  const { isAuthenticated, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Redirect to sign in if not authenticated
    if (!loading && !isAuthenticated) {
      router.push('/auth/signin?redirect=/chat');
    }
  }, [isAuthenticated, loading, router]);

  // Invalidate task cache when component mounts to ensure tasks sync
  // This ensures that when switching from chat to tasks view, the latest data is shown
  useEffect(() => {
    if (isAuthenticated) {
      // Invalidate cache to ensure fresh data when switching views
      api.invalidateCache('/tasks');
    }
  }, [isAuthenticated]);

  // Show loading state while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <Loader2 className="w-12 h-12 mx-auto mb-4 text-blue-600 animate-spin" />
          <p className="text-gray-600 dark:text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  // Show nothing while redirecting
  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800">
      {/* Page header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 shadow-sm"
      >
        <div className="container mx-auto px-4 py-6">
          {/* View Toggle and Breadcrumb */}
          <div className="flex items-center justify-between mb-4">
            <Link
              href="/"
              className="inline-flex items-center text-blue-600 dark:text-blue-400 hover:underline text-sm"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4 mr-1"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                />
              </svg>
              Back to Dashboard
            </Link>
            <ViewToggle />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl">
                <MessageSquare className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                  AI Task Assistant
                </h1>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  Manage your tasks through natural conversation
                </p>
              </div>
            </div>

            {/* Quick tips */}
            <div className="hidden lg:block">
              <div className="bg-blue-50 dark:bg-blue-900/20 px-4 py-2 rounded-lg border border-blue-200 dark:border-blue-800">
                <p className="text-xs text-blue-800 dark:text-blue-300 font-medium">
                  Try: "Add a task", "Show my tasks", "Mark task as done"
                </p>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Chat interface */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="container mx-auto px-4 py-6"
      >
        <div className="h-[calc(100vh-240px)] max-w-7xl mx-auto">
          <ChatInterface />
        </div>
      </motion.div>

      {/* Helper text for mobile */}
      <div className="lg:hidden fixed bottom-20 left-0 right-0 px-4 pointer-events-none">
        <div className="bg-blue-50 dark:bg-blue-900/20 px-4 py-2 rounded-lg border border-blue-200 dark:border-blue-800 shadow-lg">
          <p className="text-xs text-blue-800 dark:text-blue-300 text-center">
            Try: "Add a task", "Show my tasks", "Mark task as done"
          </p>
        </div>
      </div>
    </div>
  );
}
