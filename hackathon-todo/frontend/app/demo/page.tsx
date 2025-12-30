'use client';

import React, { useState } from 'react';
import {
  Sidebar,
  BentoGrid,
  Card3D,
  GlareCard,
  VanishInput,
  AnimatedModal,
  BackgroundBeams,
  ExpandableCard,
  InfiniteMovingCards
} from '@/components/ui';
import SearchBar from '@/components/tasks/SearchBar';
import { Calendar, CheckCircle, Clock, Tag, Star } from 'lucide-react';

interface BentoCardProps {
  title: string;
  description: string;
  href?: string;
  className?: string;
  children?: React.ReactNode;
}

const BentoCard: React.FC<BentoCardProps> = ({
  title,
  description,
  href,
  className = '',
  children
}) => {
  return (
    <div
      className={`rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-6 transition-all duration-300 hover:shadow-lg hover:border-blue-300 dark:hover:border-blue-700 ${className}`}
    >
      <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{title}</h3>
      <p className="text-gray-600 dark:text-gray-400 mb-4">{description}</p>
      {children}
      {href && (
        <a
          href={href}
          className="inline-flex items-center text-blue-600 dark:text-blue-400 hover:underline mt-4"
        >
          Learn more
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </a>
      )}
    </div>
  );
};

const AceternityUIDemoPage = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [taskInput, setTaskInput] = useState('');

  const handleAddTask = (value: string) => {
    console.log('Adding task:', value);
    setTaskInput(value);
  };

  const bentoItems = [
    {
      id: 1,
      title: 'Task Management',
      description: 'Efficiently organize and track your daily tasks',
      className: 'md:col-span-2',
    },
    {
      id: 2,
      title: 'Priority System',
      description: 'Set priorities to focus on what matters most',
      className: 'md:col-span-1',
    },
    {
      id: 3,
      title: 'Smart Reminders',
      description: 'Never miss important deadlines',
      className: 'md:col-span-1',
    },
    {
      id: 4,
      title: 'Analytics',
      description: 'Track your productivity over time',
      className: 'md:col-span-2',
    },
  ];

  const movingCards = [
    { id: 1, title: 'Complete Project', description: 'Finish the quarterly report', date: 'Due: Tomorrow' },
    { id: 2, title: 'Team Meeting', description: 'Weekly sync with the team', date: 'Today, 3 PM' },
    { id: 3, title: 'Research', description: 'Investigate new technologies', date: 'Next Week' },
    { id: 4, title: 'Review', description: 'Code review for new features', date: 'Dec 15' },
  ];

  return (
    <BackgroundBeams className="min-h-screen">
      <div className="flex">
        {/* Sidebar */}
        <Sidebar isOpen={sidebarOpen} toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />

        <div className="flex-1 p-6">
          {/* Header */}
          <header className="flex justify-between items-center mb-8">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              <span>☰</span>
            </button>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Aceternity UI Demo
            </h1>
            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center text-white font-semibold">
              U
            </div>
          </header>

          <main className="space-y-12">
            {/* Search Bar Demo */}
            <section className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Search Tasks</h2>
              <SearchBar
                onSearch={(query) => console.log('Search query:', query)}
                placeholder="Search tasks by title, description, or tags..."
                className="mb-8"
              />
            </section>

            {/* Vanish Input Demo */}
            <section className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Add New Task</h2>
              <VanishInput
                placeholder={['What needs to be done?', 'Add a new task...', 'Type your task here...']}
                onSubmit={handleAddTask}
                className="mb-8"
              />
            </section>

            {/* Bento Grid Demo */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Dashboard Overview</h2>
              <BentoGrid className="max-w-4xl mx-auto">
                {bentoItems.map((item) => (
                  <BentoCard
                    key={item.id}
                    title={item.title}
                    description={item.description}
                    href="#"
                    className={item.className}
                  >
                    <div className="flex justify-end">
                      <Star className="w-6 h-6 text-yellow-500" />
                    </div>
                  </BentoCard>
                ))}
              </BentoGrid>
            </section>

            {/* 3D Card Demo */}
            <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Card3D
                title="Today's Focus"
                description="Complete the UI components demo"
              >
                <div className="flex items-center gap-2 text-green-600 dark:text-green-400">
                  <CheckCircle className="w-5 h-5" />
                  <span>In Progress</span>
                </div>
              </Card3D>

              <Card3D
                title="Upcoming Deadline"
                description="Submit hackathon project"
              >
                <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
                  <Clock className="w-5 h-5" />
                  <span>Due: Dec 20</span>
                </div>
              </Card3D>

              <Card3D
                title="Completed Tasks"
                description="Reviewed 5 tasks today"
              >
                <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
                  <Calendar className="w-5 h-5" />
                  <span>Statistics</span>
                </div>
              </Card3D>
            </section>

            {/* Glare Card Demo */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Interactive Elements</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <GlareCard>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Task Analytics</h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-4">Visualize your productivity trends</p>
                  <button
                    onClick={() => setModalOpen(true)}
                    className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg font-medium"
                  >
                    View Details
                  </button>
                </GlareCard>

                <GlareCard>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Tag Management</h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-4">Organize tasks with custom tags</p>
                  <div className="flex gap-2">
                    <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 rounded-md text-sm">
                      Work
                    </span>
                    <span className="px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200 rounded-md text-sm">
                      Personal
                    </span>
                  </div>
                </GlareCard>
              </div>
            </section>

            {/* Expandable Card Demo */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Detailed Task View</h2>
              <ExpandableCard
                title="Complete UI Component Integration"
                className="max-w-2xl mx-auto"
                expandedContent={
                  <div className="space-y-4">
                    <p className="text-gray-600 dark:text-gray-400">This task involves integrating all UI components with proper styling and animations.</p>
                    <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
                      <p className="text-sm font-semibold text-gray-900 dark:text-white mb-2">Subtasks:</p>
                      <ul className="list-disc list-inside space-y-1 text-sm text-gray-600 dark:text-gray-400">
                        <li>Setup component library</li>
                        <li>Implement responsive design</li>
                        <li>Add dark mode support</li>
                      </ul>
                    </div>
                  </div>
                }
              >
                <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                  <Tag className="w-4 h-4" />
                  <span>Priority: High</span>
                </div>
              </ExpandableCard>
            </section>

            {/* Infinite Moving Cards Demo */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Task Feed</h2>
              <div className="h-64 overflow-hidden">
                <InfiniteMovingCards
                  items={movingCards}
                  direction="left"
                  speed="normal"
                />
              </div>
            </section>
          </main>
        </div>
      </div>

      {/* Modal Demo */}
      <AnimatedModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Task Analytics"
      >
        <div className="space-y-4">
          <p className="text-gray-600 dark:text-gray-400">
            Detailed analytics about your task completion rates and productivity trends.
          </p>
          <div className="h-48 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center">
            <p className="text-gray-500 dark:text-gray-400">Chart visualization would appear here</p>
          </div>
          <div className="flex justify-end gap-3">
            <button
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300"
            >
              Cancel
            </button>
            <button
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg font-medium"
            >
              Confirm
            </button>
          </div>
        </div>
      </AnimatedModal>
    </BackgroundBeams>
  );
};

export default AceternityUIDemoPage;