import { useState, useRef, useEffect } from 'react';
import { IconMenu2, IconSearch, IconSun, IconMoon, IconCheckbox, IconLogout } from '@tabler/icons-react';
import { useUiStore } from '@/store/uiStore';
import { useAuthStore } from '@/store/authStore';
import { useLogout } from '@/hooks/useAuth';

export function Navbar() {
  const { sidebarOpen, toggleSidebar, theme, setTheme, openSearch } = useUiStore();
  const user    = useAuthStore(s => s.user);
  const logout  = useLogout();
  const initials = user?.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) ?? '?';

  const [avatarOpen, setAvatarOpen] = useState(false);
  const avatarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!avatarOpen) return;
    const handler = (e: MouseEvent) => {
      if (!avatarRef.current?.contains(e.target as Node)) setAvatarOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [avatarOpen]);

  useEffect(() => {
    if (!avatarOpen) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') setAvatarOpen(false); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [avatarOpen]);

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

      {/* Theme toggle */}
      <button
        onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        aria-label="Toggle theme"
        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--t1)', padding: 6, borderRadius: 8, display: 'flex' }}
      >
        {theme === 'dark' ? <IconSun size={18} /> : <IconMoon size={18} />}
      </button>

      {/* Avatar + dropdown */}
      {user && (
        <div ref={avatarRef} style={{ position: 'relative' }}>
          <button
            onClick={() => setAvatarOpen(o => !o)}
            aria-label="User menu"
            style={{
              width: 30, height: 30, borderRadius: '50%',
              background: 'linear-gradient(135deg, #7C3AED, #4F46E5)',
              border: 'none', cursor: 'pointer', padding: 0,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 12, fontWeight: 700, color: '#fff', flexShrink: 0,
            }}
          >{initials}</button>

          {avatarOpen && (
            <div style={{
              position: 'absolute', top: '100%', right: 0, marginTop: 6,
              background: 'var(--bg1)', border: '1px solid var(--b1)',
              borderRadius: 8, padding: 4, boxShadow: '0 4px 16px rgba(0,0,0,.15)',
              zIndex: 200, minWidth: 160,
            }}>
              <div style={{ padding: '6px 10px 6px', borderBottom: '1px solid var(--b1)', marginBottom: 4 }}>
                <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--t0)', margin: 0 }}>{user.name}</p>
                <p style={{ fontSize: 11, color: 'var(--t3)', margin: 0 }}>{user.email}</p>
              </div>
              <button
                onClick={() => { logout.mutate(); setAvatarOpen(false); }}
                style={{ width: '100%', textAlign: 'left', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--t1)', fontSize: 13, padding: '6px 10px', borderRadius: 6, display: 'flex', alignItems: 'center', gap: 8 }}
              >
                <IconLogout size={14} /> Sign out
              </button>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
