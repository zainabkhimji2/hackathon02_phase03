'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';

interface VanishInputProps {
  placeholder: string[];
  onSubmit: (value: string) => void;
  className?: string;
}

const VanishInput: React.FC<VanishInputProps> = ({ placeholder, onSubmit, className = '' }) => {
  const [value, setValue] = useState('');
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (value.trim()) {
      onSubmit(value);
      setValue('');
    }
  };

  return (
    <form onSubmit={handleSubmit} className={`relative w-full max-w-2xl mx-auto ${className}`}>
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="w-full px-6 py-4 bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-xl text-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 pr-16"
          placeholder=""
        />

        {showPlaceholder && !value && (
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="absolute left-6 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 pointer-events-none"
          >
            {placeholderText}
          </motion.span>
        )}

        <motion.button
          whileTap={{ scale: 0.95 }}
          type="submit"
          disabled={!value.trim()}
          className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg px-4 py-2 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-lg"
        >
          Add
        </motion.button>
      </div>

      {/* Animated underline effect */}
      <motion.div
        className="absolute bottom-0 left-0 w-full h-0.5 bg-gradient-to-r from-blue-500 to-purple-600"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: value ? 1 : 0 }}
        transition={{ duration: 0.3 }}
      />
    </form>
  );
};

export default VanishInput;