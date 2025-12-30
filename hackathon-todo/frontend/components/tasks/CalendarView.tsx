'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import { GlareCard } from '@/components/ui/GlareCard';
import { Task } from '@/types/task';
import { format, addMonths, subMonths, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, parseISO } from 'date-fns';
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react';

interface CalendarViewProps {
  tasks: Task[];
  onDateSelect?: (date: Date, tasks: Task[]) => void;
  className?: string;
}

const CalendarView: React.FC<CalendarViewProps> = ({
  tasks = [],
  onDateSelect,
  className = ''
}) => {
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const goToPreviousMonth = () => {
    setCurrentDate(subMonths(currentDate, 1));
  };

  const goToNextMonth = () => {
    setCurrentDate(addMonths(currentDate, 1));
  };

  const goToToday = () => {
    setCurrentDate(new Date());
    setSelectedDate(new Date());
  };

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

  // Add padding days for the start of the week
  const startDay = daysInMonth[0];
  const endDay = daysInMonth[daysInMonth.length - 1];
  const startPadding = Array(7).fill(null).slice(0, startDay.getDay()).map((_, i) => {
    const date = new Date(startDay);
    date.setDate(date.getDate() - startDay.getDay() + i);
    return date;
  });
  const endPadding = Array(7).fill(null).slice(0, 6 - endDay.getDay()).map((_, i) => {
    const date = new Date(endDay);
    date.setDate(date.getDate() + i + 1);
    return date;
  });
  const allDays = [...startPadding, ...daysInMonth, ...endPadding];

  // Group tasks by date
  const tasksByDate: Record<string, Task[]> = {};
  tasks.forEach(task => {
    if (task.due_date) {
      const dateKey = format(parseISO(task.due_date), 'yyyy-MM-dd');
      if (!tasksByDate[dateKey]) {
        tasksByDate[dateKey] = [];
      }
      tasksByDate[dateKey].push(task);
    }
  });

  const handleDateClick = (date: Date) => {
    setSelectedDate(date);
    if (onDateSelect) {
      const dateKey = format(date, 'yyyy-MM-dd');
      onDateSelect(date, tasksByDate[dateKey] || []);
    }
  };

  const getPriorityColor = (priority?: string) => {
    switch (priority?.toLowerCase()) {
      case 'high':
        return 'bg-red-500';
      case 'medium':
        return 'bg-yellow-500';
      case 'low':
        return 'bg-green-500';
      default:
        return 'bg-gray-500';
    }
  };

  return (
    <div className={className}>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          {format(currentDate, 'MMMM yyyy')}
        </h2>
        <div className="flex items-center space-x-2">
          <Button variant="outline" onClick={goToPreviousMonth}>
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <Button onClick={goToToday} variant="outline">
            Today
          </Button>
          <Button variant="outline" onClick={goToNextMonth}>
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 mb-2">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <div
            key={day}
            className="text-center text-sm font-medium text-gray-500 dark:text-gray-400 py-2"
          >
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {allDays.map((day, index) => {
          if (!day) return <div key={index} className="h-24" />;

          const dateKey = format(day, 'yyyy-MM-dd');
          const dayTasks = tasksByDate[dateKey] || [];
          const isCurrentMonth = isSameMonth(day, currentDate);
          const isToday = isSameDay(day, new Date());
          const isSelected = selectedDate && isSameDay(day, selectedDate);

          return (
            <GlareCard
              key={index}
              className={`h-24 p-2 cursor-pointer transition-all ${
                !isCurrentMonth ? 'opacity-50' : ''
              } ${
                isSelected
                  ? 'ring-2 ring-blue-500'
                  : isToday
                    ? 'ring-1 ring-blue-300 dark:ring-blue-700'
                    : ''
              }`}
            >
              <div
                className={`h-full flex flex-col ${
                  isToday ? 'bg-blue-50 dark:bg-blue-900/30 rounded-lg' : ''
                }`}
                onClick={() => handleDateClick(day)}
              >
                <div className="flex justify-between items-center px-1">
                  <span className={`text-sm font-medium ${
                    isToday ? 'text-blue-700 dark:text-blue-300' :
                    isCurrentMonth ? 'text-gray-900 dark:text-white' :
                    'text-gray-400 dark:text-gray-500'
                  }`}>
                    {format(day, 'd')}
                  </span>
                  {dayTasks.length > 0 && (
                    <span className="text-xs bg-blue-500 text-white rounded-full w-5 h-5 flex items-center justify-center">
                      {dayTasks.length}
                    </span>
                  )}
                </div>

                <div className="flex-1 overflow-y-auto mt-1 px-1">
                  {dayTasks.slice(0, 2).map((task, idx) => (
                    <div
                      key={idx}
                      className="text-xs truncate px-1 py-0.5 rounded mb-0.5 flex items-center"
                    >
                      <span className={`w-2 h-2 rounded-full mr-1 ${getPriorityColor(task.priority)}`}></span>
                      <span className="truncate">{task.title}</span>
                    </div>
                  ))}
                  {dayTasks.length > 2 && (
                    <div className="text-xs text-gray-500 dark:text-gray-400 px-1">
                      +{dayTasks.length - 2} more
                    </div>
                  )}
                </div>
              </div>
            </GlareCard>
          );
        })}
      </div>

      {/* Selected date tasks panel */}
      {selectedDate && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 p-4 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700"
        >
          <h3 className="text-lg font-semibold mb-3 flex items-center">
            <Calendar className="w-5 h-5 mr-2 text-blue-500" />
            Tasks for {format(selectedDate, 'MMMM d, yyyy')}
          </h3>

          {tasksByDate[format(selectedDate, 'yyyy-MM-dd')]?.length ? (
            <div className="space-y-2">
              {tasksByDate[format(selectedDate, 'yyyy-MM-dd')]?.map((task, index) => (
                <div
                  key={index}
                  className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg flex items-start"
                >
                  <div className={`w-3 h-3 rounded-full mt-1.5 mr-3 ${getPriorityColor(task.priority)}`}></div>
                  <div>
                    <h4 className="font-medium text-gray-900 dark:text-white">{task.title}</h4>
                    {task.description && (
                      <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                        {task.description}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 dark:text-gray-400 italic">No tasks scheduled for this day.</p>
          )}
        </motion.div>
      )}
    </div>
  );
};

export default CalendarView;