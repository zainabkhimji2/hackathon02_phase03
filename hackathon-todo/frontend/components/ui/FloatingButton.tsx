'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { PlusIcon } from 'lucide-react';
import AnimatedModal from './AnimatedModal';
import TaskForm from '../tasks/TaskForm';
import { z } from 'zod';

// Define the schema for validation to match TaskForm
const taskSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title must be less than 200 characters'),
  description: z.string().max(1000, 'Description must be less than 1000 characters').optional().or(z.literal('')),
  priority: z.enum(['low', 'medium', 'high'], {
    required_error: 'Priority is required',
  }),
  due_date: z.string().optional(),
  tags: z.string().optional(),
});

type TaskFormValues = z.infer<typeof taskSchema>;

interface FloatingButtonProps {
  onTaskSubmit: (data: TaskFormValues) => void;
  loading?: boolean;
}

const FloatingButton: React.FC<FloatingButtonProps> = ({ onTaskSubmit, loading }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleFormSubmit = (data: TaskFormValues) => {
    onTaskSubmit(data);
    setIsModalOpen(false);
  };

  const handleCancel = () => {
    setIsModalOpen(false);
  };

  return (
    <>
      {/* Floating Action Button */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsModalOpen(true)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-full shadow-lg hover:shadow-xl flex items-center justify-center transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-blue-300/50 dark:focus:ring-blue-700/50"
        aria-label="Add new task"
      >
        <motion.span
          animate={{ rotate: 0 }}
          whileHover={{ rotate: 90 }}
          transition={{ duration: 0.2 }}
        >
          <PlusIcon className="w-6 h-6" />
        </motion.span>
      </motion.button>

      {/* Modal with TaskForm */}
      <AnimatedModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Create New Task"
      >
        <TaskForm
          onSubmit={handleFormSubmit}
          onCancel={handleCancel}
          loading={loading}
          className="bg-transparent shadow-none border-0 p-0"
        />
      </AnimatedModal>
    </>
  );
};

export default FloatingButton;