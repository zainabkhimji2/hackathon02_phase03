'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Input } from '@/components/ui/VanishInput';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import { Calendar, Clock, X } from 'lucide-react';

interface DateTimePickerProps {
  value?: Date | null;
  onChange: (date: Date | null) => void;
  className?: string;
  placeholder?: string;
  showTime?: boolean;
}

const DateTimePicker: React.FC<DateTimePickerProps> = ({
  value,
  onChange,
  className = '',
  placeholder = 'Select date',
  showTime = true
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [dateInput, setDateInput] = useState(value ? value.toISOString().split('T')[0] : '');
  const [timeInput, setTimeInput] = useState(value && showTime ? value.toTimeString().substring(0, 5) : '');

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setDateInput(e.target.value);
    updateDateTime(e.target.value, timeInput);
  };

  const handleTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTimeInput(e.target.value);
    updateDateTime(dateInput, e.target.value);
  };

  const updateDateTime = (dateStr: string, timeStr: string) => {
    if (dateStr) {
      const newDate = new Date(dateStr);
      if (showTime && timeStr) {
        const [hours, minutes] = timeStr.split(':').map(Number);
        newDate.setHours(hours, minutes, 0, 0);
      } else if (showTime) {
        // If time is not set but showTime is true, default to 00:00
        newDate.setHours(0, 0, 0, 0);
      }
      onChange(newDate);
    } else {
      onChange(null);
    }
  };

  const clearDateTime = () => {
    setDateInput('');
    setTimeInput('');
    onChange(null);
  };

  const formatDateDisplay = (date: Date | null) => {
    if (!date) return '';
    return date.toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      ...(showTime ? { hour: '2-digit', minute: '2-digit' } : {})
    });
  };

  return (
    <div className={cn('relative', className)}>
      <div className="relative">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-full flex items-center justify-between px-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl text-left focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
        >
          <div className="flex items-center">
            <Calendar className="w-4 h-4 mr-2 text-gray-500" />
            <span className={value ? 'text-gray-900 dark:text-white' : 'text-gray-500'}>
              {value ? formatDateDisplay(value) : placeholder}
            </span>
          </div>
          {value && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                clearDateTime();
              }}
              className="ml-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 rounded-full p-1 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </button>
      </div>

      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
          className="absolute top-full left-0 mt-2 w-full bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 z-50 p-4"
        >
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Date
              </label>
              <input
                type="date"
                value={dateInput}
                onChange={handleDateChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
              />
            </div>

            {showTime && (
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Time
                </label>
                <input
                  type="time"
                  value={timeInput}
                  onChange={handleTimeChange}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                />
              </div>
            )}

            <div className="flex justify-end space-x-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsOpen(false)}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => setIsOpen(false)}
              >
                OK
              </Button>
            </div>
          </div>
        </motion.div>
      )}

      {/* Click outside handler */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  );
};

export default DateTimePicker;