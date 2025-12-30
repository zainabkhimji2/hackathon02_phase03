'use client';

import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Bot, Loader2 } from 'lucide-react';
import { Message } from '@/types/chat';

interface MessageListProps {
  messages: Message[];
  isLoading?: boolean;
  className?: string;
}

const MessageList: React.FC<MessageListProps> = ({ messages, isLoading = false, className = '' }) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Format timestamp for display
  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInMs = now.getTime() - date.getTime();
    const diffInMinutes = Math.floor(diffInMs / 60000);

    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;

    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours}h ago`;

    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Empty state when no messages
  if (messages.length === 0 && !isLoading) {
    return (
      <div className={`flex flex-col items-center justify-center h-full text-gray-500 dark:text-gray-400 ${className}`}>
        <Bot className="w-16 h-16 mb-4 text-gray-300 dark:text-gray-600" />
        <p className="text-lg font-medium mb-2">Start a conversation</p>
        <p className="text-sm text-center max-w-md">
          Ask me to manage your tasks! Try saying:
        </p>
        <div className="mt-4 space-y-2 text-sm">
          <p className="bg-gray-100 dark:bg-gray-800 px-4 py-2 rounded-lg">"Add buy groceries to my list"</p>
          <p className="bg-gray-100 dark:bg-gray-800 px-4 py-2 rounded-lg">"Show my pending tasks"</p>
          <p className="bg-gray-100 dark:bg-gray-800 px-4 py-2 rounded-lg">"Mark task 3 as done"</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex-1 overflow-y-auto px-4 py-6 space-y-4 ${className}`}>
      <AnimatePresence mode="popLayout">
        {messages.map((message, index) => (
          <motion.div
            key={`${message.id}-${message.created_at}-${index}`}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className={`flex items-start gap-3 ${
              message.sender === 'user' ? 'flex-row-reverse' : 'flex-row'
            }`}
          >
            {/* Avatar */}
            <div
              className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                message.sender === 'user'
                  ? 'bg-blue-100 dark:bg-blue-900'
                  : 'bg-purple-100 dark:bg-purple-900'
              }`}
            >
              {message.sender === 'user' ? (
                <User className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              ) : (
                <Bot className="w-4 h-4 text-purple-600 dark:text-purple-400" />
              )}
            </div>

            {/* Message content */}
            <div
              className={`flex flex-col max-w-[75%] ${
                message.sender === 'user' ? 'items-end' : 'items-start'
              }`}
            >
              <motion.div
                className={`px-4 py-3 rounded-2xl ${
                  message.sender === 'user'
                    ? 'bg-blue-600 text-white rounded-tr-none'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white rounded-tl-none'
                }`}
                whileHover={{ scale: 1.02 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              >
                <p className="text-sm whitespace-pre-wrap break-words">{message.content}</p>
              </motion.div>
              <span className="text-xs text-gray-500 dark:text-gray-400 mt-1 px-2">
                {formatTimestamp(message.timestamp || message.created_at)}
              </span>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Loading indicator */}
      {isLoading && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="flex items-start gap-3"
        >
          <div className="flex-shrink-0 w-8 h-8 rounded-full bg-purple-100 dark:bg-purple-900 flex items-center justify-center">
            <Bot className="w-4 h-4 text-purple-600 dark:text-purple-400" />
          </div>
          <div className="px-4 py-3 rounded-2xl rounded-tl-none bg-gray-100 dark:bg-gray-800">
            <Loader2 className="w-5 h-5 text-gray-600 dark:text-gray-400 animate-spin" />
          </div>
        </motion.div>
      )}

      {/* Scroll anchor */}
      <div ref={messagesEndRef} />
    </div>
  );
};

export default MessageList;
