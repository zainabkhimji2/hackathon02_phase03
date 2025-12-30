'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';

interface Card3DProps {
  title: string;
  description: string;
  children?: React.ReactNode;
  className?: string;
}

const Card3D: React.FC<Card3DProps> = ({ title, description, children, className = '' }) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div
      className={`relative w-full max-w-sm mx-auto ${className}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      whileHover={{ y: -5 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
    >
      {/* 3D Card */}
      <motion.div
        className="relative rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-6 shadow-xl overflow-hidden"
        animate={{
          rotateY: isHovered ? 5 : 0,
          rotateX: isHovered ? 5 : 0,
        }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      >
        {/* Glare effect */}
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-r from-transparent via-white/20 to-transparent rotate-45 translate-x-20 -translate-y-20"></div>
        </div>

        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{title}</h3>
        <p className="text-gray-600 dark:text-gray-400 mb-4">{description}</p>

        {children && (
          <div className="mt-4">
            {children}
          </div>
        )}

        {/* Subtle shadow */}
        <div className="absolute -bottom-4 -left-4 w-full h-full bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-2xl -z-20 blur-xl"></div>
      </motion.div>
    </motion.div>
  );
};

export default Card3D;