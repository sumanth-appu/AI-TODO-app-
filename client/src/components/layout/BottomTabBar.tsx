import { NavLink } from 'react-router-dom';
import { IconInbox, IconCalendarEvent, IconFolder, IconLayoutKanban, IconMenu2 } from '@tabler/icons-react';
import { useUiStore } from '@/store/uiStore';

const tabs = [
  { to: '/inbox',    Icon: IconInbox,          label: 'Inbox' },
  { to: '/today',    Icon: IconCalendarEvent,   label: 'Today' },
  { to: '/projects', Icon: IconFolder,          label: 'Projects' },
  { to: '/kanban',   Icon: IconLayoutKanban,    label: 'Board' },
];

export function BottomTabBar() {
  const { toggleSidebar } = useUiStore();

  return (
    <nav className="flex sm:hidden" style={{
      position: 'fixed', bottom: 0, left: 0, right: 0, height: 60,
      background: 'var(--bg1)', borderTop: '1px solid var(--b1)',
      zIndex: 55,
    }}>
      {tabs.map(({ to, Icon, label }) => (
        <NavLink key={to} to={to} style={({ isActive }) => ({
          flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center',
          justifyContent: 'center', gap: 3, textDecoration: 'none',
          color: isActive ? 'var(--accent)' : 'var(--t2)', fontSize: 10, fontWeight: 500,
        })}>
          <Icon size={20} />
          {label}
        </NavLink>
      ))}
      <button onClick={toggleSidebar} style={{
        flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center',
        justifyContent: 'center', gap: 3, background: 'none', border: 'none',
        cursor: 'pointer', color: 'var(--t2)', fontSize: 10, fontWeight: 500,
      }}>
        <IconMenu2 size={20} />
        More
      </button>
    </nav>
  );
}
