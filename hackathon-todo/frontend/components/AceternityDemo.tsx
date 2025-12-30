'use client';

import { motion } from 'framer-motion';
import { ArrowRightIcon } from 'lucide-react';
import React from 'react';

const AceternityDemo = () => {
  return (
    <div className="w-full max-w-4xl mx-auto p-8 rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 shadow-lg">
      <div className="relative">
        {/* Spotlight effect container */}
        <div className="relative overflow-hidden rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
          {/* Spotlight effect */}
          <div className="absolute -top-40 left-0 h-96 w-96 rounded-full bg-blue-500/20 blur-[100px] dark:bg-blue-600/30 animate-pulse"></div>

          <div className="relative z-10 p-8">
            <h2 className="text-2xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Aceternity UI Demo
            </h2>

            <p className="text-gray-600 dark:text-gray-300 mb-6">
              This is a demonstration of Aceternity UI components working with Tailwind CSS.
              The configuration supports modern animations and styling.
            </p>

            <div className="flex items-center gap-4">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg font-medium shadow-lg hover:shadow-xl transition-all duration-300 flex items-center gap-2"
              >
                Get Started
                <ArrowRightIcon className="w-4 h-4" />
              </motion.button>

              <div className="relative group">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg blur opacity-75 group-hover:opacity-100 transition-all duration-300"></div>
                <button className="relative px-6 py-3 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-lg font-medium border border-gray-200 dark:border-gray-700">
                  Learn More
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Meteor effect */}
        <div className="relative h-32 mt-8 overflow-hidden">
          {[...Array(3)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute left-0 top-4 h-px w-24 bg-gradient-to-r from-blue-500/0 via-blue-500/100 to-blue-500/0"
              animate={{
                x: ['0%', '100%'],
                opacity: [0, 1, 0],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                delay: i * 0.5,
                ease: "linear",
              }}
              style={{
                left: '-100%',
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default AceternityDemo;