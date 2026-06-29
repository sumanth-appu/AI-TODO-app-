import { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { useUiStore } from '@/store/uiStore';
import { Navbar } from './Navbar';
import { Sidebar } from './Sidebar';
import { TaskDetailPanel } from '@/components/tasks/TaskDetailPanel';
import { SearchOverlay } from '@/components/ui/SearchOverlay';
import { AddTaskForm } from '@/components/tasks/AddTaskForm';

export function Layout() {
  const { sidebarOpen, closeSidebar, openTaskId } = useUiStore();
  const [addTaskOpen, setAddTaskOpen] = useState(false);

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName?.toUpperCase();
      if (tag === 'INPUT' || tag === 'TEXTAREA' || (e.target as HTMLElement)?.isContentEditable) return;
      if (e.key === 'q' || e.key === 'Q') setAddTaskOpen(true);
    };
    document.addEventListener('keydown', h);
    return () => document.removeEventListener('keydown', h);
  }, []);

  return (
    <div className="app-shell">
      <Navbar />

      <div className="app-body">
        {/* Sidebar mobile overlay */}
        <div
          className={`sb-overlay${sidebarOpen ? ' visible' : ''}`}
          onClick={closeSidebar}
          aria-hidden="true"
        />

        <Sidebar />

        <main className="main-content">
          <Outlet />
        </main>

        {/* Task detail panel */}
        {openTaskId !== null && <TaskDetailPanel taskId={openTaskId} />}
      </div>

      <SearchOverlay />

      {/* D-07: Global Q shortcut — floating add task form */}
      {addTaskOpen && (
        <div
          style={{
            position: 'fixed', inset: 0, zIndex: 300,
            background: 'rgba(0,0,0,.4)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: 16,
          }}
          onClick={(e) => { if (e.target === e.currentTarget) setAddTaskOpen(false); }}
        >
          <div style={{ width: '100%', maxWidth: 520 }}>
            <AddTaskForm defaultOpen onCancel={() => setAddTaskOpen(false)} />
          </div>
        </div>
      )}
    </div>
  );
}
