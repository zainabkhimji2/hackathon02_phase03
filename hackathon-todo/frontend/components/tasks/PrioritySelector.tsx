'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface PriorityOption {
  value: 'low' | 'medium' | 'high';
  label: string;
  color: string;
  bgColor: string;
  accentColor: string;
}

interface PrioritySelectorProps {
  value: 'low' | 'medium' | 'high';
  onChange: (priority: 'low' | 'medium' | 'high') => void;
  className?: string;
  disabled?: boolean;
}

const PrioritySelector: React.FC<PrioritySelectorProps> = ({
  value,
  onChange,
  className = '',
  disabled = false
}) => {
  const priorityOptions: PriorityOption[] = [
    {
      value: 'low',
      label: 'Low',
      color: 'text-green-600 dark:text-green-400',
      bgColor: 'bg-green-50 dark:bg-green-900/20',
      accentColor: 'from-green-500 to-emerald-500'
    },
    {
      value: 'medium',
      label: 'Medium',
      color: 'text-yellow-600 dark:text-yellow-400',
      bgColor: 'bg-yellow-50 dark:bg-yellow-900/20',
      accentColor: 'from-yellow-500 to-amber-500'
    },
    {
      value: 'high',
      label: 'High',
      color: 'text-red-600 dark:text-red-400',
      bgColor: 'bg-red-50 dark:bg-red-900/20',
      accentColor: 'from-red-500 to-rose-500'
    }
  ];

  return (
    <div className={cn("flex space-x-2", className)}>
      {priorityOptions.map((option) => {
        const isSelected = value === option.value;

        return (
          <motion.button
            key={option.value}
            type="button"
            onClick={() => !disabled && onChange(option.value)}
            disabled={disabled}
            className={cn(
              "relative px-4 py-3 rounded-xl font-medium transition-all duration-200 flex-1 text-center min-w-[90px] border",
              option.bgColor,
              "border-gray-200 dark:border-gray-700",
              "focus:outline-none focus:ring-2 focus:ring-offset-2",
              "hover:shadow-sm hover:scale-[1.02]",
              isSelected ?
                (option.value === 'high' ? 'ring-2 ring-red-500 border-red-500' :
                 option.value === 'medium' ? 'ring-2 ring-yellow-500 border-yellow-500' :
                 'ring-2 ring-green-500 border-green-500') :
                '',
              {
                'opacity-50 cursor-not-allowed': disabled,
                'cursor-pointer': !disabled,
                'transform-gpu': true
              }
            )}
            whileHover={!disabled ? { y: -2 } : {}}
            whileTap={!disabled ? { scale: 0.98 } : {}}
            aria-pressed={isSelected}
            aria-disabled={disabled}
          >
            <span className="flex items-center justify-center">
              <span className={cn(
                "w-3 h-3 rounded-full mr-2 transition-all duration-200",
                option.value === 'high' ? 'bg-red-500' :
                option.value === 'medium' ? 'bg-yellow-500' :
                'bg-green-500'
              )} />
              <span className={cn(option.color, "font-semibold")}>
                {option.label}
              </span>
            </span>

            {/* Animated selection indicator */}
            {isSelected && (
              <motion.div
                layoutId="prioritySelectionIndicator"
                className={cn(
                  "absolute inset-0 rounded-xl pointer-events-none -z-10",
                  option.value === 'high' ? 'bg-gradient-to-r from-red-500/5 to-rose-500/5' :
                  option.value === 'medium' ? 'bg-gradient-to-r from-yellow-500/5 to-amber-500/5' :
                  'bg-gradient-to-r from-green-500/5 to-emerald-500/5'
                )}
                initial={false}
                transition={{
                  type: "spring",
                  bounce: 0.2,
                  duration: 0.4
                }}
              />
            )}

            {/* Focus ring with gradient */}
            {isSelected && (
              <motion.div
                className={cn(
                  "absolute -inset-0.5 rounded-xl opacity-20 blur-sm",
                  option.value === 'high' ? 'bg-gradient-to-r from-red-500/40 to-rose-500/40' :
                  option.value === 'medium' ? 'bg-gradient-to-r from-yellow-500/40 to-amber-500/40' :
                  'bg-gradient-to-r from-green-500/40 to-emerald-500/40'
                )}
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.2 }}
                transition={{ duration: 0.3 }}
              />
            )}
          </motion.button>
        );
      })}
    </div>
  );
};

export default PrioritySelector;