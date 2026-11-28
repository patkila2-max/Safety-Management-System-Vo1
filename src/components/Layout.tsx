import React, { useState } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import { ModuleId } from '../types';

interface LayoutProps {
  activeModule: ModuleId;
  onModuleChange: (module: ModuleId) => void;
  children: React.ReactNode;
}

export default function Layout({ activeModule, onModuleChange, children }: LayoutProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <Sidebar
        activeModule={activeModule}
        onModuleChange={onModuleChange}
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(c => !c)}
      />
      <div className="flex-1 flex flex-col min-w-0">
        <Header activeModule={activeModule} />
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
