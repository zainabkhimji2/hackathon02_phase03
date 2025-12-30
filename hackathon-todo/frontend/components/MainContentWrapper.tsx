'use client';

import { useSidebar } from '@/context/SidebarContext';
import { ReactNode } from 'react';

const MainContentWrapper = ({ children }: { children: ReactNode }) => {
  const { sidebarOpen } = useSidebar();

  return (
    <div className={`flex-1 flex flex-col min-h-screen ${sidebarOpen ? 'lg:ml-64' : 'lg:ml-0'} transition-all duration-300 ease-in-out`}>
      {children}
    </div>
  );
};

export default MainContentWrapper;