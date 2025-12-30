'use client';

import React, { useEffect, useState, useRef } from 'react';
import { motion } from 'framer-motion';

interface Card {
  id: number;
  title: string;
  description: string;
  date: string;
}

interface InfiniteMovingCardsProps {
  items: Card[];
  direction?: 'left' | 'right';
  speed?: 'slow' | 'normal' | 'fast';
  className?: string;
}

const InfiniteMovingCards: React.FC<InfiniteMovingCardsProps> = ({
  items,
  direction = 'left',
  speed = 'normal',
  className = ''
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);

  const [start, setStart] = useState(false);

  const speedMap = {
    slow: 50,
    normal: 25,
    fast: 10,
  };

  useEffect(() => {
    if (scrollerRef.current) {
      const scrollerContent = [...scrollerRef.current.children];

      scrollerContent.forEach((item) => {
        const duplicatedItem = item.cloneNode(true);
        if (scrollerRef.current) {
          scrollerRef.current.appendChild(duplicatedItem);
        }
      });

      setStart(true);
    }
  }, []);

  return (
    <div
      ref={containerRef}
      className={`overflow-hidden [mask-image:linear-gradient(to_right,transparent,white_20%,white_80%,transparent)] ${className}`}
    >
      <motion.div
        ref={scrollerRef}
        animate={{
          x: direction === 'right' ? [0, -100] : [0, 100],
        }}
        transition={{
          duration: speedMap[speed],
          repeat: Infinity,
          ease: 'linear',
        }}
        className="flex gap-4"
      >
        {items.map((item, idx) => (
          <div
            key={idx}
            className="w-80 max-w-sm flex-shrink-0 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-6 shadow-lg"
          >
            <div className="flex flex-col gap-2">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">{item.title}</h3>
              <p className="text-gray-600 dark:text-gray-400">{item.description}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">{item.date}</p>
            </div>
          </div>
        ))}
      </motion.div>
    </div>
  );
};

export default InfiniteMovingCards;