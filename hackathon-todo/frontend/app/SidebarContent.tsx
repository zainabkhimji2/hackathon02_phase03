'use client';

import { useSidebar } from '@/context/SidebarContext';
import Sidebar from '@/components/ui/Sidebar';
import { useState } from 'react';

export const SidebarContent = () => {
  const { sidebarOpen, closeSidebar } = useSidebar();
  const [isMounted, setIsMounted] = useState(false);

  // We need to wait for client-side hydration to manage state
  if (!isMounted) {
    return null;
  }

  return (
    <Sidebar isOpen={sidebarOpen} toggleSidebar={closeSidebar} />
  );
};