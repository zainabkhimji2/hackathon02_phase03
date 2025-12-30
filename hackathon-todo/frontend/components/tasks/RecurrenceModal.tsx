'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import { AnimatedModal } from '@/components/ui/AnimatedModal';
import { GlareCard } from '@/components/ui/GlareCard';

interface RecurrenceRule {
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
  interval: number;
  endDate?: Date | null;
  daysOfWeek?: number[]; // 0 = Sunday, 1 = Monday, etc.
  dayOfMonth?: number;
  monthOfYear?: number;
}

interface RecurrenceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (rule: RecurrenceRule) => void;
  initialRule?: RecurrenceRule;
}

const RecurrenceModal: React.FC<RecurrenceModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialRule = {
    frequency: 'daily',
    interval: 1,
    endDate: null,
    daysOfWeek: [],
    dayOfMonth: 1,
    monthOfYear: 1
  }
}) => {
  const [frequency, setFrequency] = useState<RecurrenceRule['frequency']>(initialRule.frequency || 'daily');
  const [interval, setInterval] = useState<number>(initialRule.interval || 1);
  const [endDate, setEndDate] = useState<string>(initialRule.endDate ? initialRule.endDate.toISOString().split('T')[0] : '');
  const [daysOfWeek, setDaysOfWeek] = useState<number[]>(initialRule.daysOfWeek || []);
  const [dayOfMonth, setDayOfMonth] = useState<number>(initialRule.dayOfMonth || 1);
  const [monthOfYear, setMonthOfYear] = useState<number>(initialRule.monthOfYear || 1);

  const toggleDay = (day: number) => {
    if (daysOfWeek.includes(day)) {
      setDaysOfWeek(daysOfWeek.filter(d => d !== day));
    } else {
      setDaysOfWeek([...daysOfWeek, day]);
    }
  };

  const handleSave = () => {
    const rule: RecurrenceRule = {
      frequency,
      interval,
      endDate: endDate ? new Date(endDate) : null,
      daysOfWeek: frequency === 'weekly' ? daysOfWeek : undefined,
      dayOfMonth: frequency === 'monthly' ? dayOfMonth : undefined,
      monthOfYear: frequency === 'yearly' ? monthOfYear : undefined
    };
    onSave(rule);
    onClose();
  };

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const monthNames = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
  ];

  return (
    <AnimatedModal
      isOpen={isOpen}
      onClose={onClose}
      title="Recurring Task Settings"
    >
      <div className="space-y-6">
        {/* Frequency Selection */}
        <div>
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Recurrence Frequency</h3>
          <div className="grid grid-cols-2 gap-2">
            {(['daily', 'weekly', 'monthly', 'yearly'] as const).map((freq) => (
              <GlareCard key={freq} className="p-4">
                <button
                  onClick={() => setFrequency(freq)}
                  className={cn(
                    'w-full py-2 px-3 rounded-lg text-sm font-medium transition-colors',
                    frequency === freq
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                  )}
                >
                  {freq.charAt(0).toUpperCase() + freq.slice(1)}
                </button>
              </GlareCard>
            ))}
          </div>
        </div>

        {/* Interval */}
        <div>
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Repeat Every</h3>
          <div className="flex items-center space-x-3">
            <input
              type="number"
              min="1"
              value={interval}
              onChange={(e) => setInterval(Math.max(1, parseInt(e.target.value) || 1))}
              className="w-20 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            />
            <span className="text-gray-700 dark:text-gray-300">
              {frequency === 'daily' && 'day(s)'}
              {frequency === 'weekly' && 'week(s)'}
              {frequency === 'monthly' && 'month(s)'}
              {frequency === 'yearly' && 'year(s)'}
            </span>
          </div>
        </div>

        {/* Days of Week (for weekly) */}
        {frequency === 'weekly' && (
          <div>
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Repeat On</h3>
            <div className="grid grid-cols-7 gap-2">
              {dayNames.map((day, index) => (
                <GlareCard key={day} className="p-2">
                  <button
                    onClick={() => toggleDay(index)}
                    className={cn(
                      'w-full py-2 rounded text-xs font-medium transition-colors',
                      daysOfWeek.includes(index)
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                    )}
                  >
                    {day}
                  </button>
                </GlareCard>
              ))}
            </div>
          </div>
        )}

        {/* Day of Month (for monthly) */}
        {frequency === 'monthly' && (
          <div>
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Day of Month</h3>
            <div className="flex items-center space-x-3">
              <input
                type="number"
                min="1"
                max="31"
                value={dayOfMonth}
                onChange={(e) => setDayOfMonth(Math.max(1, Math.min(31, parseInt(e.target.value) || 1)))}
                className="w-20 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
              />
              <span className="text-gray-700 dark:text-gray-300">of each month</span>
            </div>
          </div>
        )}

        {/* Month of Year (for yearly) */}
        {frequency === 'yearly' && (
          <div>
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Month of Year</h3>
            <div className="grid grid-cols-4 gap-2">
              {monthNames.map((month, index) => (
                <GlareCard key={month} className="p-2">
                  <button
                    onClick={() => setMonthOfYear(index + 1)}
                    className={cn(
                      'w-full py-2 rounded text-xs font-medium transition-colors',
                      monthOfYear === index + 1
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                    )}
                  >
                    {month}
                  </button>
                </GlareCard>
              ))}
            </div>
          </div>
        )}

        {/* End Date */}
        <div>
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">End Date (Optional)</h3>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end space-x-3 pt-4">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave}>
            Save Recurrence
          </Button>
        </div>
      </div>
    </AnimatedModal>
  );
};

export default RecurrenceModal;