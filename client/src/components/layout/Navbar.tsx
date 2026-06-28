import { IconMenu2, IconSearch, IconCheckbox } from '@tabler/icons-react';
import { useUiStore } from '@/store/uiStore';

export function Navbar() {
  const { sidebarOpen, toggleSidebar, openSearch } = useUiStore();

  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, height: 'var(--navbar-h)',
      background: 'var(--bg1)', borderBottom: '1px solid var(--b1)',
      display: 'flex', alignItems: 'center', gap: 12, padding: '0 16px',
      zIndex: 60, backdropFilter: 'blur(16px)',
    }}>
      {/* Hamburger */}
      <button
        onClick={toggleSidebar}
        aria-label={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--t1)', padding: 6, borderRadius: 8, display: 'flex' }}
      >
        <IconMenu2 size={20} />
      </button>

      {/* Brand */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1 }}>
        <IconCheckbox size={22} color="var(--accent)" />
        <span style={{ fontWeight: 700, fontSize: 15, color: 'var(--t0)', letterSpacing: '-.02em' }} className="hidden sm:block">
          TodoApp
        </span>
      </div>

      {/* Search */}
      <button
        onClick={openSearch}
        aria-label="Search tasks"
        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--t1)', padding: 6, borderRadius: 8, display: 'flex' }}
      >
        <IconSearch size={18} />
      </button>
    </nav>
  );
}
