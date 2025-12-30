'use client';

import React from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { ListTodo, MessageSquare } from 'lucide-react';

interface ViewToggleProps {
  className?: string;
}

const ViewToggle: React.FC<ViewToggleProps> = ({ className = '' }) => {
  const router = useRouter();
  const pathname = usePathname();

  const isTasksView = pathname === '/tasks';
  const isChatView = pathname === '/chat';

  const handleViewChange = (view: 'tasks' | 'chat') => {
    if (view === 'tasks' && !isTasksView) {
      router.push('/tasks');
    } else if (view === 'chat' && !isChatView) {
      router.push('/chat');
    }
  };

  return (
    <div className={`inline-flex items-center bg-gray-100 dark:bg-gray-800 rounded-2xl p-1 gap-1 ${className}`}>
      {/* Tasks View Button */}
      <motion.button
        onClick={() => handleViewChange('tasks')}
        className={`relative flex items-center gap-2 px-4 py-2 rounded-xl font-medium text-sm transition-all duration-200
          ${
            isTasksView
              ? 'text-white'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
          }
        `}
        whileHover={{ scale: isTasksView ? 1 : 1.02 }}
        whileTap={{ scale: 0.98 }}
        aria-label="Switch to tasks view"
      >
        {isTasksView && (
          <motion.div
            layoutId="activeView"
            className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl"
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          />
        )}
        <ListTodo className="w-4 h-4 relative z-10" />
        <span className="relative z-10">Tasks</span>
      </motion.button>

      {/* Chat View Button */}
      <motion.button
        onClick={() => handleViewChange('chat')}
        className={`relative flex items-center gap-2 px-4 py-2 rounded-xl font-medium text-sm transition-all duration-200
          ${
            isChatView
              ? 'text-white'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
          }
        `}
        whileHover={{ scale: isChatView ? 1 : 1.02 }}
        whileTap={{ scale: 0.98 }}
        aria-label="Switch to chat view"
      >
        {isChatView && (
          <motion.div
            layoutId="activeView"
            className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl"
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          />
        )}
        <MessageSquare className="w-4 h-4 relative z-10" />
        <span className="relative z-10">Chat</span>
      </motion.button>
    </div>
  );
};

export default ViewToggle;
