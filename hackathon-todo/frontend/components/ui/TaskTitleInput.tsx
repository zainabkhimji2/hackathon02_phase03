'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';

interface TaskTitleInputProps {
  placeholder: string[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

const TaskTitleInput: React.FC<TaskTitleInputProps> = ({
  placeholder,
  value,
  onChange,
  className = ''
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [placeholderText, setPlaceholderText] = useState(placeholder[0] || '');
  const [showPlaceholder, setShowPlaceholder] = useState(true);
  const inputRef = useRef<HTMLInputElement>(null);

  // Cycle through placeholder texts
  useEffect(() => {
    if (placeholder.length === 0) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % placeholder.length);
    }, 2000);

    return () => clearInterval(interval);
  }, [placeholder]);

  // Update placeholder text with animation
  useEffect(() => {
    if (placeholder.length > 0) {
      setShowPlaceholder(false);
      const timer = setTimeout(() => {
        setPlaceholderText(placeholder[currentIndex]);
        setShowPlaceholder(true);
      }, 200);
      return () => clearTimeout(timer);
    }
  }, [currentIndex, placeholder]);

  return (
    <div className={`relative w-full ${className}`}>
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-4 py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 pr-4"
        placeholder=""
      />

      {showPlaceholder && !value && (
        <motion.span
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 pointer-events-none"
        >
          {placeholderText}
        </motion.span>
      )}

      {/* Animated underline effect */}
      <motion.div
        className="absolute bottom-0 left-0 w-full h-0.5 bg-gradient-to-r from-blue-500 to-purple-600"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: value ? 1 : 0 }}
        transition={{ duration: 0.3 }}
      />
    </div>
  );
};

export default TaskTitleInput;