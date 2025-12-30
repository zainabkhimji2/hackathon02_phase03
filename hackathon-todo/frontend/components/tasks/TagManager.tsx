'use client';

import React, { useState, useRef, KeyboardEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Tag as TagIcon } from 'lucide-react';

interface TagManagerProps {
  tags: string[];
  onTagsChange: (tags: string[]) => void;
  placeholder?: string;
  className?: string;
}

const TagManager = ({
  tags = [],
  onTagsChange,
  placeholder = 'Add a tag...',
  className = ''
}: TagManagerProps) => {
  const [inputValue, setInputValue] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const addTag = () => {
    if (inputValue.trim() && !tags.includes(inputValue.trim())) {
      onTagsChange([...tags, inputValue.trim()]);
      setInputValue('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    onTagsChange(tags.filter(tag => tag !== tagToRemove));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag();
    } else if (e.key === 'Backspace' && inputValue === '' && tags.length > 0) {
      // Remove last tag when backspace is pressed with empty input
      const newTags = [...tags];
      newTags.pop();
      onTagsChange(newTags);
    }
  };

  const handleBlur = () => {
    setIsFocused(false);
    // Add tag when clicking outside or tabbing away
    if (inputValue.trim()) {
      addTag();
    }
  };

  // Generate consistent colors for tags based on their content
  const getTagColor = (tag: string) => {
    const colors = [
      'bg-gradient-to-r from-blue-100 to-blue-50 text-blue-800 border border-blue-200',
      'bg-gradient-to-r from-green-100 to-green-50 text-green-800 border border-green-200',
      'bg-gradient-to-r from-purple-100 to-purple-50 text-purple-800 border border-purple-200',
      'bg-gradient-to-r from-yellow-100 to-yellow-50 text-yellow-800 border border-yellow-200',
      'bg-gradient-to-r from-pink-100 to-pink-50 text-pink-800 border border-pink-200',
      'bg-gradient-to-r from-indigo-100 to-indigo-50 text-indigo-800 border border-indigo-200',
      'bg-gradient-to-r from-red-100 to-red-50 text-red-800 border border-red-200',
      'bg-gradient-to-r from-teal-100 to-teal-50 text-teal-800 border border-teal-200',
    ];

    // Simple hash function to consistently map tag to color
    let hash = 0;
    for (let i = 0; i < tag.length; i++) {
      hash = tag.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
  };

  return (
    <div className={`relative ${className}`}>
      <div
        className={`
          flex flex-wrap items-center gap-2 min-h-[48px] w-full p-3
          border border-input bg-background rounded-xl
          focus-within:ring-2 focus-within:ring-ring focus-within:border-ring
          bg-white/50 backdrop-blur-sm
          transition-all duration-300 ease-in-out
          ${isFocused ? 'shadow-lg border-ring' : 'shadow-sm'}
        `}
      >
        <AnimatePresence>
          {tags.map((tag, index) => (
            <motion.div
              key={tag}
              initial={{ scale: 0, opacity: 0, y: 20, rotate: -10 }}
              animate={{ scale: 1, opacity: 1, y: 0, rotate: 0 }}
              exit={{ scale: 0, opacity: 0, x: 20, rotate: 10 }}
              transition={{
                type: 'spring',
                stiffness: 300,
                damping: 25,
                mass: 0.8,
              }}
              className={`
                flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium
                ${getTagColor(tag)} cursor-pointer
                hover:scale-105 hover:shadow-md transition-all duration-200
                group relative overflow-hidden
              `}
              onClick={() => removeTag(tag)}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
              <TagIcon size={14} className="opacity-70" />
              <span className="relative z-10">{tag}</span>
              <motion.button
                type="button"
                className="ml-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200 relative z-10"
                onClick={(e) => {
                  e.stopPropagation();
                  removeTag(tag);
                }}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <X size={14} />
              </motion.button>
            </motion.div>
          ))}
        </AnimatePresence>

        <motion.input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => setIsFocused(true)}
          onBlur={handleBlur}
          placeholder={tags.length === 0 ? placeholder : ''}
          className={`
            flex-1 min-w-[120px] border-none outline-none
            placeholder:text-muted-foreground/70 text-foreground
            bg-transparent py-1.5
            ${tags.length === 0 ? 'py-2' : ''}
          `}
          initial={{ width: '100%' }}
          animate={{ width: '100%' }}
        />
      </div>

      {inputValue && (
        <motion.div
          initial={{ opacity: 0, y: -15, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -15, scale: 0.95 }}
          transition={{ type: 'spring', damping: 20 }}
          className="absolute top-full left-0 mt-2 z-50"
        >
          <div className="bg-popover border border-border rounded-xl shadow-lg p-2 min-w-[200px] backdrop-blur-sm">
            <button
              type="button"
              onClick={addTag}
              className="flex items-center gap-2 px-3 py-2 text-sm text-foreground hover:bg-accent rounded-md transition-colors duration-200 w-full"
            >
              <div className="flex items-center justify-center w-6 h-6 rounded-full bg-primary/10 text-primary">
                <Plus size={14} />
              </div>
              <span>Add tag: "{inputValue}"</span>
            </button>
          </div>
        </motion.div>
      )}

      {tags.length > 0 && (
        <motion.p
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-xs text-muted-foreground mt-2"
        >
          {tags.length} tag{tags.length !== 1 ? 's' : ''} added
        </motion.p>
      )}
    </div>
  );
};

export default TagManager;