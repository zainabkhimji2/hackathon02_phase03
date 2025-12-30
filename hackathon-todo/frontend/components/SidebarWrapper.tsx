'use client';

import { useSidebar } from '@/context/SidebarContext';
import Sidebar from '@/components/ui/Sidebar';

const SidebarWrapper = () => {
  const { sidebarOpen, toggleSidebar } = useSidebar();

  return <Sidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} />;
};

export default SidebarWrapper;