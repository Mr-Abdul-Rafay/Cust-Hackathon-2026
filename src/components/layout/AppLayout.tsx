import React from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { ScrollArea } from '../ui/scroll-area';

export const AppLayout: React.FC = () => {
  return (
    <div className="flex h-screen w-screen overflow-hidden bg-neutral-50 dark:bg-neutral-950 font-sans text-neutral-800 dark:text-neutral-100">
      {/* Sidebar navigation */}
      <Sidebar />

      {/* Main app panel */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Header container */}
        <Header />

        {/* Dynamic content scroll view */}
        <main className="flex-1 overflow-hidden relative">
          <ScrollArea className="h-full w-full">
            <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8">
              <Outlet />
            </div>
          </ScrollArea>
        </main>
      </div>
    </div>
  );
};
