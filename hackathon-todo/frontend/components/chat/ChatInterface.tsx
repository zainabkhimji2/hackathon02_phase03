'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, Trash2, Plus, AlertCircle } from 'lucide-react';
import MessageList from './MessageList';
import MessageInput from './MessageInput';
import { Message, Conversation } from '@/types/chat';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

interface ChatInterfaceProps {
  className?: string;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ className = '' }) => {
  const { token, user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoadingConversations, setIsLoadingConversations] = useState(true);

  // Load conversations on mount
  useEffect(() => {
    if (token && user) {
      loadConversations();
    }
  }, [token, user]);

  // Load messages when conversation changes
  useEffect(() => {
    if (currentConversationId) {
      loadMessages(currentConversationId);
    } else {
      setMessages([]);
    }
  }, [currentConversationId]);

  const loadConversations = async () => {
    if (!token || !user) return;

    try {
      setIsLoadingConversations(true);
      const response = await api.getConversations(token);
      // The API returns { conversations: [...], total, limit, offset }
      // so we need to extract the conversations array from the response
      const conversationsData = response.conversations || [];
      setConversations(conversationsData);

      // Auto-select most recent conversation if available
      if (conversationsData.length > 0 && !currentConversationId) {
        setCurrentConversationId(conversationsData[0].id);
      }
    } catch (err) {
      console.error('Failed to load conversations:', err);
      setError('Failed to load conversations. Please try again.');
    } finally {
      setIsLoadingConversations(false);
    }
  };

  const loadMessages = async (conversationId: string) => {
    if (!token) return;

    try {
      const response = await api.getConversationMessages(conversationId, token);
      // The API returns { messages: [...], conversation_id, total }
      // so we need to extract the messages array from the response
      const messagesData = response.messages || [];
      setMessages(messagesData);
      setError(null);
    } catch (err) {
      console.error('Failed to load messages:', err);
      setError('Failed to load messages. Please try again.');
    }
  };

  const handleSendMessage = async (messageContent: string) => {
    if (!token || !user || !messageContent.trim()) return;

    // Optimistically add user message to UI
    const tempUserMessage: Message = {
      id: `temp-${Date.now()}`,
      conversation_id: currentConversationId || '',
      sender: 'user',
      content: messageContent,
      timestamp: new Date().toISOString(),
      created_at: new Date().toISOString()
    };

    setMessages(prev => [...prev, tempUserMessage]);
    setIsLoading(true);
    setError(null);

    try {
      const response = await api.sendChatMessage(
        {
          message: messageContent,
          conversation_id: currentConversationId || undefined
        },
        token
      );

      // Update current conversation ID if it's a new conversation
      if (!currentConversationId && response.conversation_id) {
        setCurrentConversationId(response.conversation_id);
        await loadConversations(); // Reload to show new conversation in list
      }

      // Replace temp message with actual response
      setMessages(prev => [
        ...prev.filter(m => m.id !== tempUserMessage.id),
        {
          ...tempUserMessage,
          id: `user-${response.message.id}`,
          conversation_id: response.conversation_id
        },
        response.message
      ]);

      // Invalidate task cache to ensure synchronization with task list view
      // This ensures that when user switches to /tasks, they see the latest data
      api.invalidateCache('/tasks');
    } catch (err: any) {
      console.error('Failed to send message:', err);

      // Remove optimistic message on error
      setMessages(prev => prev.filter(m => m.id !== tempUserMessage.id));

      // Show user-friendly error message
      if (err.status === 503 || err.message?.includes('AI service')) {
        setError(
          'The AI service is temporarily unavailable. Please try again later or use the traditional task management view.'
        );
      } else {
        setError('Failed to send message. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleNewConversation = () => {
    setCurrentConversationId(null);
    setMessages([]);
    setError(null);
  };

  const handleDeleteConversation = async (conversationId: string) => {
    if (!token || !window.confirm('Are you sure you want to delete this conversation?')) return;

    try {
      await api.deleteConversation(conversationId, token);

      // Update UI
      setConversations(prev => prev.filter(c => c.id !== conversationId));

      // Clear current conversation if it was deleted
      if (currentConversationId === conversationId) {
        handleNewConversation();
      }
    } catch (err) {
      console.error('Failed to delete conversation:', err);
      setError('Failed to delete conversation. Please try again.');
    }
  };

  return (
    <div className={`flex h-full bg-white dark:bg-gray-900 rounded-lg shadow-lg overflow-hidden ${className}`}>
      {/* Sidebar - Conversations list */}
      <div className="w-80 border-r border-gray-200 dark:border-gray-700 flex flex-col bg-gray-50 dark:bg-gray-800">
        {/* Sidebar header */}
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
              <MessageSquare className="w-5 h-5 mr-2 text-blue-600" />
              Conversations
            </h2>
            <motion.button
              onClick={handleNewConversation}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="p-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors"
              aria-label="New conversation"
            >
              <Plus className="w-4 h-4" />
            </motion.button>
          </div>
        </div>

        {/* Conversations list */}
        <div className="flex-1 overflow-y-auto">
          {isLoadingConversations ? (
            <div className="flex items-center justify-center h-32">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : conversations.length === 0 ? (
            <div className="p-4 text-center text-gray-500 dark:text-gray-400">
              <p className="text-sm">No conversations yet.</p>
              <p className="text-xs mt-1">Start a new chat!</p>
            </div>
          ) : (
            <div className="space-y-1 p-2">
              <AnimatePresence>
                {conversations.map((conversation) => (
                  <motion.div
                    key={conversation.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className={`group relative p-3 rounded-lg cursor-pointer transition-all ${
                      currentConversationId === conversation.id
                        ? 'bg-blue-100 dark:bg-blue-900/30 border border-blue-300 dark:border-blue-700'
                        : 'hover:bg-gray-100 dark:hover:bg-gray-700 border border-transparent'
                    }`}
                    onClick={() => setCurrentConversationId(conversation.id)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                          {conversation.title || 'New Conversation'}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                          {new Date(conversation.updated_at).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric'
                          })}
                        </p>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteConversation(conversation.id);
                        }}
                        className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-100 dark:hover:bg-red-900/30 text-red-600 dark:text-red-400 transition-opacity"
                        aria-label="Delete conversation"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>

      {/* Main chat area */}
      <div className="flex-1 flex flex-col">
        {/* Error banner */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-red-50 dark:bg-red-900/20 border-b border-red-200 dark:border-red-800 p-3"
            >
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0" />
                <p className="text-sm text-red-800 dark:text-red-200 flex-1">{error}</p>
                <button
                  onClick={() => setError(null)}
                  className="text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-200 text-sm font-medium"
                >
                  Dismiss
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Messages area */}
        <MessageList messages={messages} isLoading={isLoading} className="flex-1" />

        {/* Input area */}
        <MessageInput
          onSendMessage={handleSendMessage}
          isLoading={isLoading}
          disabled={!token || !user}
          placeholder={
            !token || !user
              ? 'Please sign in to chat...'
              : 'Ask me to manage your tasks...'
          }
        />
      </div>
    </div>
  );
};

export default ChatInterface;
