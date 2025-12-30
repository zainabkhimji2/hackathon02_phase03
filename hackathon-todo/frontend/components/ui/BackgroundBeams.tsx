'use client';

import React from 'react';
import { motion } from 'framer-motion';

interface BackgroundBeamsProps {
  children?: React.ReactNode;
  className?: string;
}

const BackgroundBeams: React.FC<BackgroundBeamsProps> = ({ children, className = '' }) => {
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className={`relative min-h-screen w-full overflow-hidden ${className}`}>
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-900" />

      {/* Beams */}
      {[...Array(5)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute top-0 left-1/4 h-full w-1 bg-gradient-to-b from-transparent via-blue-500/20 to-transparent"
          animate={{
            scaleY: [1, 1.3, 1],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            delay: i * 0.5,
            ease: "easeInOut",
          }}
          style={{
            left: `${20 + i * 15}%`,
          }}
        />
      ))}

      {/* Diagonal beams */}
      {[...Array(3)].map((_, i) => (
        <motion.div
          key={`diag-${i}`}
          className="absolute w-full h-1 bg-gradient-to-r from-transparent via-purple-500/20 to-transparent"
          animate={{
            x: ['-100vw', '100vw'],
            opacity: [0, 1, 0],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            delay: i * 1.5,
            ease: "linear",
          }}
          style={{
            top: `${30 + i * 20}%`,
            transformOrigin: 'left',
            rotate: i % 2 === 0 ? 15 : -15,
          }}
        />
      ))}

      {/* Particles - only render on client side */}
      {mounted && [...Array(20)].map((_, i) => (
        <motion.div
          key={`particle-${i}`}
          className="absolute rounded-full bg-blue-400/20 dark:bg-blue-500/20"
          initial={{ width: Math.random() * 10 + 2, height: Math.random() * 10 + 2, opacity: 0 }}
          animate={{
            x: [Math.random() * window.innerWidth, Math.random() * window.innerWidth],
            y: [Math.random() * window.innerHeight, Math.random() * window.innerHeight],
            opacity: [0, 1, 0],
          }}
          transition={{
            duration: 5 + Math.random() * 5,
            repeat: Infinity,
            delay: Math.random() * 5,
          }}
          style={{
            left: Math.random() * 100 + '%',
            top: Math.random() * 100 + '%',
          }}
        />
      ))}

      {/* Content */}
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
};

export default BackgroundBeams;