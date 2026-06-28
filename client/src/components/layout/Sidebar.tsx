import { useState, useRef, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  IconInbox, IconCalendarEvent, IconCalendar, IconCheck,
  IconChevronLeft, IconChevronRight, IconPlus, IconTag,
} from '@tabler/icons-react';
import { useUiStore } from '@/store/uiStore';
import { useProjects, useCreateProject } from '@/hooks/useProjects';
import { useLogout } from '@/hooks/useAuth';

const PROJECT_COLORS = ['#8B7CF7', '#F97316', '#22C55E', '#EF4444', '#3B82F6', '#EC4899', '#F59E0B', '#14B8A6'];

export function Sidebar() {
  const { sidebarOpen, sidebarCollapsed, collapseSidebar, closeSidebar } = useUiStore();
  const { data: projects } = useProjects();
  const createProject = useCreateProject();
  const logout = useLogout();
  const navigate = useNavigate();

  const [addingProject, setAddingProject] = useState(false);
  const [newName, setNewName] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (addingProject) inputRef.current?.focus();
  }, [addingProject]);

  const handleAddProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const color = PROJECT_COLORS[(projects?.length ?? 0) % PROJECT_COLORS.length];
    try {
      const project = await createProject.mutateAsync({ name: newName.trim(), color });
      setNewName('');
      setAddingProject(false);
      navigate(`/projects/${project.id}`);
      closeSidebar();
    } catch {
      // leave form open so user can retry
    }
  };

  const cancelAdd = () => { setNewName(''); setAddingProject(false); };

  const cls = [
    'sidebar',
    sidebarCollapsed ? 'collapsed' : '',
    sidebarOpen ? 'mobile-open' : '',
  ].filter(Boolean).join(' ');

  const navItem = (to: string, Icon: React.ElementType, label: string) => (
    <NavLink to={to} onClick={closeSidebar} style={({ isActive }) => ({
      display: 'flex', alignItems: 'center', gap: 10, padding: '7px 12px',
      borderRadius: 8, textDecoration: 'none', fontSize: 13, fontWeight: 500,
      color: isActive ? 'var(--accent2)' : 'var(--t1)',
      background: isActive ? 'var(--b1)' : 'transparent',
      borderLeft: isActive ? '2px solid var(--accent)' : '2px solid transparent',
      transition: 'background .15s, color .15s',
      overflow: 'hidden', whiteSpace: 'nowrap',
    })}>
      <Icon size={16} style={{ flexShrink: 0 }} />
      <span className="sidebar-label">{label}</span>
    </NavLink>
  );

  return (
    <aside className={cls}>
      <div style={{ padding: '12px 8px', flex: 1, overflow: 'hidden auto', display: 'flex', flexDirection: 'column', gap: 2 }}>
        <p className="sidebar-label" style={{ fontSize: 10, fontWeight: 700, color: 'var(--t3)', letterSpacing: '.08em', padding: '4px 12px 6px', textTransform: 'uppercase' }}>Views</p>
        {navItem('/inbox',     IconInbox,         'Inbox')}
        {navItem('/today',     IconCalendarEvent, 'Today')}
        {navItem('/upcoming',  IconCalendar,      'Upcoming')}
        {navItem('/completed', IconCheck,         'Completed')}

        {/* Projects */}
        <div style={{ marginTop: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', padding: '4px 12px 6px', justifyContent: 'space-between' }}>
            <p className="sidebar-label" style={{ fontSize: 10, fontWeight: 700, color: 'var(--t3)', letterSpacing: '.08em', textTransform: 'uppercase' }}>Projects</p>
            <button
              onClick={() => setAddingProject(true)}
              aria-label="Add project"
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--t3)', display: 'flex' }}
              className="sidebar-label"
            >
              <IconPlus size={13} />
            </button>
          </div>

          {addingProject && (
            <form onSubmit={handleAddProject} style={{ padding: '2px 12px 6px' }}>
              <input
                ref={inputRef}
                value={newName}
                onChange={e => setNewName(e.target.value)}
                onKeyDown={e => e.key === 'Escape' && cancelAdd()}
                onBlur={() => !newName.trim() && cancelAdd()}
                placeholder="Project name"
                style={{
                  width: '100%', padding: '6px 8px', fontSize: 13,
                  background: 'var(--bg)', border: '1px solid var(--accent)',
                  borderRadius: 6, color: 'var(--t1)', outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
            </form>
          )}

          {projects?.map(p => (
            <NavLink key={p.id} to={`/projects/${p.id}`} onClick={closeSidebar} style={({ isActive }) => ({
              display: 'flex', alignItems: 'center', gap: 10, padding: '7px 12px',
              borderRadius: 8, textDecoration: 'none', fontSize: 13, fontWeight: 500,
              color: isActive ? 'var(--accent2)' : 'var(--t1)',
              background: isActive ? 'var(--b1)' : 'transparent',
              borderLeft: isActive ? '2px solid var(--accent)' : '2px solid transparent',
              overflow: 'hidden', whiteSpace: 'nowrap',
            })}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: p.color, flexShrink: 0 }} />
              <span className="sidebar-label">{p.name}</span>
              <span className="sidebar-label" style={{ marginLeft: 'auto', fontSize: 11, color: 'var(--t3)' }}>
                {p._count?.tasks ?? 0}
              </span>
            </NavLink>
          ))}

          {/* Labels section */}
          <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', padding: '4px 12px 6px' }}>
            <p className="sidebar-label" style={{ fontSize: 10, fontWeight: 700, color: 'var(--t3)', letterSpacing: '.08em', textTransform: 'uppercase' }}>
              <IconTag size={10} style={{ display: 'inline', marginRight: 4 }} />Labels
            </p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div style={{ padding: '8px', borderTop: '1px solid var(--b1)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <button
          onClick={() => logout.mutate()}
          className="sidebar-label"
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--t2)', fontSize: 12, padding: '6px 8px', borderRadius: 6 }}
        >
          Sign out
        </button>
        <button
          onClick={collapseSidebar}
          aria-label="Toggle sidebar width"
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--t2)', display: 'flex', padding: 6, borderRadius: 6 }}
        >
          {sidebarCollapsed ? <IconChevronRight size={14} /> : <IconChevronLeft size={14} />}
        </button>
      </div>
    </aside>
  );
}
