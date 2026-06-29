import { useState, useRef, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  IconInbox, IconCalendarEvent, IconCalendar, IconCheck,
  IconChevronLeft, IconChevronRight, IconChevronDown,
  IconPlus, IconTag, IconSun, IconMoon,
  IconDots, IconPencil, IconTrash, IconPalette, IconLogout,
} from '@tabler/icons-react';
import { useUiStore } from '@/store/uiStore';
import { useAuthStore } from '@/store/authStore';
import { useProjects, useCreateProject, useUpdateProject, useDeleteProject } from '@/hooks/useProjects';
import { useLabels, useCreateLabel, useDeleteLabel } from '@/hooks/useLabels';
import { useLogout } from '@/hooks/useAuth';
import { useTasks } from '@/hooks/useTasks';

const PROJECT_COLORS = ['#8B7CF7', '#F97316', '#22C55E', '#EF4444', '#3B82F6', '#EC4899', '#F59E0B', '#14B8A6'];

export function Sidebar() {
  const { sidebarOpen, sidebarCollapsed, collapseSidebar, closeSidebar, theme, setTheme } = useUiStore();
  const user = useAuthStore(s => s.user);
  const { data: projects = [] } = useProjects();
  const { data: labels = [] } = useLabels();
  const createProject = useCreateProject();
  const updateProject = useUpdateProject();
  const deleteProject = useDeleteProject();
  const createLabel   = useCreateLabel();
  const deleteLabel   = useDeleteLabel();
  const logout = useLogout();
  const navigate = useNavigate();

  // B-01: inbox/today counts (shared cache with page queries — no duplicate API call)
  const { data: nonCompletedTasks = [] } = useTasks({ completed: false });
  const { data: todayTasks = [] }        = useTasks({ today: true });
  const inboxCount = nonCompletedTasks.filter(t => !t.projectId).length;
  const todayCount = todayTasks.length;

  // B-05: add project form
  const [addingProject, setAddingProject]   = useState(false);
  const [newName, setNewName]               = useState('');
  const [selectedColor, setSelectedColor]   = useState(PROJECT_COLORS[0]);
  const inputRef = useRef<HTMLInputElement>(null);

  // B-03: avatar dropdown
  const [avatarOpen, setAvatarOpen] = useState(false);
  const avatarRef = useRef<HTMLDivElement>(null);

  // B-07: project context menu
  const [hoveredProjectId, setHoveredProjectId]   = useState<number | null>(null);
  const [projectMenuId, setProjectMenuId]         = useState<number | null>(null);
  const [renamingId, setRenamingId]               = useState<number | null>(null);
  const [renameValue, setRenameValue]             = useState('');
  const [colorPickerId, setColorPickerId]         = useState<number | null>(null);
  const [deleteConfirmId, setDeleteConfirmId]     = useState<number | null>(null);
  const renameRef     = useRef<HTMLInputElement>(null);
  const renameCanceled = useRef(false);

  // B-06: labels collapsible
  const [labelsCollapsed, setLabelsCollapsed] = useState(false);

  // L-01: add label form
  const [addingLabel,    setAddingLabel]   = useState(false);
  const [newLabelName,   setNewLabelName]  = useState('');
  const [newLabelColor,  setNewLabelColor] = useState(PROJECT_COLORS[0]);
  const labelInputRef = useRef<HTMLInputElement>(null);

  // L-05: label context menu
  const [hoveredLabelId,       setHoveredLabelId]       = useState<number | null>(null);
  const [labelMenuId,          setLabelMenuId]          = useState<number | null>(null);
  const [deleteLabelConfirmId, setDeleteLabelConfirmId] = useState<number | null>(null);

  // B-02: user initials
  const initials = user?.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) ?? '?';

  useEffect(() => { if (addingProject) inputRef.current?.focus(); }, [addingProject]);
  useEffect(() => { if (renamingId !== null) renameRef.current?.focus(); }, [renamingId]);
  useEffect(() => { if (addingLabel) labelInputRef.current?.focus(); }, [addingLabel]);

  // B-03: close avatar on outside click
  useEffect(() => {
    if (!avatarOpen) return;
    const handler = (e: MouseEvent) => {
      if (!avatarRef.current?.contains(e.target as Node)) setAvatarOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [avatarOpen]);

  // B-07 + L-05: close project/label menus on outside click
  useEffect(() => {
    if (!projectMenuId && !deleteConfirmId && !colorPickerId && !labelMenuId && !deleteLabelConfirmId) return;
    const handler = () => {
      setProjectMenuId(null);
      setDeleteConfirmId(null);
      setColorPickerId(null);
      setLabelMenuId(null);
      setDeleteLabelConfirmId(null);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [projectMenuId, deleteConfirmId, colorPickerId, labelMenuId, deleteLabelConfirmId]);

  // B-03 + B-07: Escape closes all menus/forms
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setAvatarOpen(false);
      setProjectMenuId(null);
      setDeleteConfirmId(null);
      setColorPickerId(null);
      setLabelMenuId(null);
      setDeleteLabelConfirmId(null);
      if (addingProject) cancelAdd();
      if (addingLabel) cancelAddLabel();
      if (renamingId !== null) { renameCanceled.current = true; setRenamingId(null); }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [addingProject, addingLabel, renamingId]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── handlers ──

  const handleAddProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    try {
      const project = await createProject.mutateAsync({ name: newName.trim(), color: selectedColor });
      setNewName('');
      setSelectedColor(PROJECT_COLORS[0]);
      setAddingProject(false);
      navigate(`/projects/${project.id}`);
      closeSidebar();
    } catch { /* leave form open so user can retry */ }
  };

  const cancelAdd = () => { setNewName(''); setSelectedColor(PROJECT_COLORS[0]); setAddingProject(false); };

  const cancelAddLabel = () => { setNewLabelName(''); setNewLabelColor(PROJECT_COLORS[0]); setAddingLabel(false); };

  const handleAddLabel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLabelName.trim()) return;
    try {
      await createLabel.mutateAsync({ name: newLabelName.trim(), color: newLabelColor });
      cancelAddLabel();
    } catch { /* leave form open for retry */ }
  };

  const handleRename = async (id: number) => {
    if (renameCanceled.current) { renameCanceled.current = false; return; }
    if (!renameValue.trim()) { setRenamingId(null); return; }
    try { await updateProject.mutateAsync({ id, data: { name: renameValue.trim() } }); }
    catch { /* ignore */ }
    setRenamingId(null);
  };

  const handleColorChange = async (id: number, color: string) => {
    try { await updateProject.mutateAsync({ id, data: { color } }); }
    catch { /* ignore */ }
    setColorPickerId(null);
  };

  const handleDeleteProject = async (id: number) => {
    try { await deleteProject.mutateAsync(id); }
    catch { /* ignore */ }
    setDeleteConfirmId(null);
  };

  const handleDeleteLabel = async (id: number) => {
    try { await deleteLabel.mutateAsync(id); }
    catch { /* ignore */ }
    setDeleteLabelConfirmId(null);
  };

  const cls = ['sidebar', sidebarCollapsed ? 'collapsed' : '', sidebarOpen ? 'mobile-open' : ''].filter(Boolean).join(' ');

  // B-01 + B-08: navItem with optional badge count and title tooltip
  const navItem = (to: string, Icon: React.ElementType, label: string, badge?: number) => (
    <NavLink
      to={to}
      onClick={closeSidebar}
      title={label}
      style={({ isActive }) => ({
        display: 'flex', alignItems: 'center', gap: 10, padding: '7px 12px',
        borderRadius: 8, textDecoration: 'none', fontSize: 13, fontWeight: 500,
        color: isActive ? 'var(--accent2)' : 'var(--t1)',
        background: isActive ? 'var(--b1)' : 'transparent',
        borderLeft: isActive ? '2px solid var(--accent)' : '2px solid transparent',
        transition: 'background .15s, color .15s',
        overflow: 'hidden', whiteSpace: 'nowrap',
      })}
    >
      <Icon size={16} style={{ flexShrink: 0 }} />
      <span className="sidebar-label" style={{ flex: 1 }}>{label}</span>
      {badge !== undefined && badge > 0 && (
        <span className="sidebar-label" style={{
          fontSize: 10, fontWeight: 700, color: 'var(--t2)',
          background: 'var(--b0)', borderRadius: 10, padding: '1px 5px',
          lineHeight: '14px', flexShrink: 0,
        }}>{badge}</span>
      )}
    </NavLink>
  );

  return (
    <aside className={cls}>
      <div style={{ padding: '12px 8px', flex: 1, overflow: 'hidden auto', display: 'flex', flexDirection: 'column', gap: 2 }}>

        {/* Views */}
        <p className="sidebar-label" style={{ fontSize: 10, fontWeight: 700, color: 'var(--t3)', letterSpacing: '.08em', padding: '4px 12px 6px', textTransform: 'uppercase' }}>Views</p>
        {navItem('/inbox',     IconInbox,         'Inbox',    inboxCount)}
        {navItem('/today',     IconCalendarEvent, 'Today',    todayCount)}
        {navItem('/upcoming',  IconCalendar,      'Upcoming')}
        {navItem('/completed', IconCheck,         'Completed')}

        {/* Projects */}
        <div style={{ marginTop: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', padding: '4px 12px 6px', justifyContent: 'space-between' }}>
            <p className="sidebar-label" style={{ fontSize: 10, fontWeight: 700, color: 'var(--t3)', letterSpacing: '.08em', textTransform: 'uppercase' }}>Projects</p>
            {/* B-05: text label when expanded, icon-only when collapsed */}
            <button
              onClick={() => { setSelectedColor(PROJECT_COLORS[projects.length % PROJECT_COLORS.length]); setAddingProject(true); }}
              aria-label="Add project"
              title="Add project"
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--t3)', display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, padding: 0 }}
            >
              <IconPlus size={13} />
              <span className="sidebar-label">Add project</span>
            </button>
          </div>

          {/* B-05: inline form with color picker */}
          {addingProject && (
            <form onSubmit={handleAddProject} style={{ padding: '2px 12px 8px' }}>
              <input
                ref={inputRef}
                value={newName}
                onChange={e => setNewName(e.target.value)}
                onKeyDown={e => e.key === 'Escape' && cancelAdd()}
                placeholder="Project name"
                style={{
                  width: '100%', padding: '6px 8px', fontSize: 13,
                  background: 'var(--bg)', border: '1px solid var(--accent)',
                  borderRadius: 6, color: 'var(--t1)', outline: 'none', boxSizing: 'border-box',
                }}
              />
              <div style={{ display: 'flex', gap: 4, marginTop: 6, flexWrap: 'wrap' }}>
                {PROJECT_COLORS.map(c => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setSelectedColor(c)}
                    style={{
                      width: 18, height: 18, borderRadius: '50%', background: c, padding: 0,
                      border: selectedColor === c ? '2px solid var(--t0)' : '2px solid transparent',
                      cursor: 'pointer', outline: 'none', boxSizing: 'border-box',
                    }}
                  />
                ))}
              </div>
              <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
                <button type="submit" style={{ flex: 1, background: 'var(--accent)', color: '#fff', border: 'none', cursor: 'pointer', fontSize: 12, padding: '5px 8px', borderRadius: 6 }}>Add</button>
                <button type="button" onClick={cancelAdd} style={{ flex: 1, background: 'var(--b0)', color: 'var(--t1)', border: 'none', cursor: 'pointer', fontSize: 12, padding: '5px 8px', borderRadius: 6 }}>Cancel</button>
              </div>
            </form>
          )}

          {/* B-07: project items with context menu */}
          {projects.map(p => (
            <div
              key={p.id}
              style={{ position: 'relative' }}
              onMouseEnter={() => setHoveredProjectId(p.id)}
              onMouseLeave={() => setHoveredProjectId(null)}
            >
              {renamingId === p.id ? (
                <form onSubmit={e => { e.preventDefault(); handleRename(p.id); }} style={{ padding: '4px 12px' }}>
                  <input
                    ref={renameRef}
                    value={renameValue}
                    onChange={e => setRenameValue(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Escape') { renameCanceled.current = true; setRenamingId(null); } }}
                    onBlur={() => handleRename(p.id)}
                    style={{
                      width: '100%', padding: '5px 8px', fontSize: 13,
                      background: 'var(--bg)', border: '1px solid var(--accent)',
                      borderRadius: 6, color: 'var(--t1)', outline: 'none', boxSizing: 'border-box',
                    }}
                  />
                </form>
              ) : (
                <NavLink
                  to={`/projects/${p.id}`}
                  onClick={closeSidebar}
                  title={p.name}
                  style={({ isActive }) => ({
                    display: 'flex', alignItems: 'center', gap: 10, padding: '7px 12px',
                    borderRadius: 8, textDecoration: 'none', fontSize: 13, fontWeight: 500,
                    color: isActive ? 'var(--accent2)' : 'var(--t1)',
                    background: isActive ? 'var(--b1)' : 'transparent',
                    borderLeft: isActive ? '2px solid var(--accent)' : '2px solid transparent',
                    overflow: 'hidden', whiteSpace: 'nowrap',
                  })}
                >
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: p.color, flexShrink: 0 }} />
                  <span className="sidebar-label" style={{ flex: 1 }}>{p.name}</span>
                  <span className="sidebar-label" style={{ fontSize: 11, color: 'var(--t3)', flexShrink: 0 }}>{p._count?.tasks ?? 0}</span>
                  {hoveredProjectId === p.id && (
                    <button
                      type="button"
                      onClick={e => { e.preventDefault(); e.stopPropagation(); setProjectMenuId(prev => prev === p.id ? null : p.id); }}
                      className="sidebar-label"
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--t2)', display: 'flex', padding: '1px 2px', borderRadius: 4, marginLeft: 2, flexShrink: 0 }}
                    >
                      <IconDots size={13} />
                    </button>
                  )}
                </NavLink>
              )}

              {/* B-07: context menu dropdown */}
              {projectMenuId === p.id && (
                <div
                  onMouseDown={e => e.stopPropagation()}
                  style={{ position: 'absolute', right: 6, top: '100%', zIndex: 200, marginTop: 2, background: 'var(--bg1)', border: '1px solid var(--b1)', borderRadius: 8, padding: 4, boxShadow: '0 4px 16px rgba(0,0,0,.15)', minWidth: 148 }}
                >
                  <button onClick={() => { setRenamingId(p.id); setRenameValue(p.name); setProjectMenuId(null); }}
                    style={{ width: '100%', textAlign: 'left', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--t1)', fontSize: 13, padding: '6px 10px', borderRadius: 6, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <IconPencil size={13} /> Rename
                  </button>
                  <button onClick={() => { setColorPickerId(p.id); setProjectMenuId(null); }}
                    style={{ width: '100%', textAlign: 'left', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--t1)', fontSize: 13, padding: '6px 10px', borderRadius: 6, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <IconPalette size={13} /> Change color
                  </button>
                  <button onClick={() => { setDeleteConfirmId(p.id); setProjectMenuId(null); }}
                    style={{ width: '100%', textAlign: 'left', background: 'none', border: 'none', cursor: 'pointer', color: '#EF4444', fontSize: 13, padding: '6px 10px', borderRadius: 6, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <IconTrash size={13} /> Delete
                  </button>
                </div>
              )}

              {/* B-07: color picker popover */}
              {colorPickerId === p.id && (
                <div
                  onMouseDown={e => e.stopPropagation()}
                  style={{ position: 'absolute', right: 6, top: '100%', zIndex: 200, marginTop: 2, background: 'var(--bg1)', border: '1px solid var(--b1)', borderRadius: 8, padding: 8, boxShadow: '0 4px 16px rgba(0,0,0,.15)' }}
                >
                  <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', width: 116 }}>
                    {PROJECT_COLORS.map(c => (
                      <button key={c} onClick={() => handleColorChange(p.id, c)}
                        style={{ width: 22, height: 22, borderRadius: '50%', background: c, border: p.color === c ? '2px solid var(--t0)' : '2px solid transparent', cursor: 'pointer', padding: 0, outline: 'none', boxSizing: 'border-box' }}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* B-07: delete confirmation */}
              {deleteConfirmId === p.id && (
                <div
                  onMouseDown={e => e.stopPropagation()}
                  style={{ position: 'absolute', right: 6, top: '100%', zIndex: 200, marginTop: 2, background: 'var(--bg1)', border: '1px solid var(--b1)', borderRadius: 8, padding: 10, boxShadow: '0 4px 16px rgba(0,0,0,.15)', minWidth: 192 }}
                >
                  <p style={{ fontSize: 12, color: 'var(--t1)', margin: '0 0 8px', lineHeight: 1.4 }}>Delete project and all its tasks?</p>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button onClick={() => handleDeleteProject(p.id)}
                      style={{ flex: 1, background: '#EF4444', border: 'none', cursor: 'pointer', color: '#fff', fontSize: 12, padding: '5px 8px', borderRadius: 6 }}>
                      Delete
                    </button>
                    <button onClick={() => setDeleteConfirmId(null)}
                      style={{ flex: 1, background: 'var(--b0)', border: 'none', cursor: 'pointer', color: 'var(--t1)', fontSize: 12, padding: '5px 8px', borderRadius: 6 }}>
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}

          {/* B-06: Labels section */}
          <div style={{ marginTop: 12 }}>
            <button
              onClick={() => setLabelsCollapsed(c => !c)}
              style={{ width: '100%', display: 'flex', alignItems: 'center', padding: '4px 12px 6px', justifyContent: 'space-between', background: 'none', border: 'none', cursor: 'pointer' }}
            >
              <p className="sidebar-label" style={{ fontSize: 10, fontWeight: 700, color: 'var(--t3)', letterSpacing: '.08em', textTransform: 'uppercase', margin: 0, display: 'flex', alignItems: 'center', gap: 4 }}>
                <IconTag size={10} /> Labels
              </p>
              <span className="sidebar-label">
                <IconChevronDown size={12} color="var(--t3)" style={{ transform: labelsCollapsed ? 'rotate(-90deg)' : 'none', transition: 'transform .15s' }} />
              </span>
            </button>
            {!labelsCollapsed && (
              <>
                {labels.length === 0 && (
                  <p className="sidebar-label" style={{ fontSize: 12, color: 'var(--t3)', padding: '2px 12px 4px', margin: 0 }}>No labels</p>
                )}
                {labels.map(label => (
                  <div key={label.id} style={{ position: 'relative' }}
                    onMouseEnter={() => setHoveredLabelId(label.id)}
                    onMouseLeave={() => setHoveredLabelId(null)}
                  >
                    <NavLink
                      to={`/labels/${label.id}`}
                      onClick={closeSidebar}
                      title={label.name}
                      style={({ isActive }) => ({
                        display: 'flex', alignItems: 'center', gap: 8, padding: '6px 12px',
                        borderRadius: 8, textDecoration: 'none', fontSize: 13, fontWeight: 500,
                        color: isActive ? 'var(--accent2)' : 'var(--t1)',
                        background: isActive ? 'var(--b1)' : 'transparent',
                        borderLeft: isActive ? '2px solid var(--accent)' : '2px solid transparent',
                        overflow: 'hidden', whiteSpace: 'nowrap',
                      })}
                    >
                      <span style={{ width: 8, height: 8, borderRadius: '50%', background: label.color, flexShrink: 0 }} />
                      <span className="sidebar-label" style={{ flex: 1 }}>{label.name}</span>
                      <span className="sidebar-label" style={{ fontSize: 11, color: 'var(--t3)', flexShrink: 0 }}>{label._count?.tasks ?? 0}</span>
                      {hoveredLabelId === label.id && (
                        <button
                          type="button"
                          onClick={e => { e.preventDefault(); e.stopPropagation(); setLabelMenuId(prev => prev === label.id ? null : label.id); }}
                          className="sidebar-label"
                          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--t2)', display: 'flex', padding: '1px 2px', borderRadius: 4, marginLeft: 2, flexShrink: 0 }}
                        >
                          <IconDots size={13} />
                        </button>
                      )}
                    </NavLink>
                    {/* L-05: label context menu */}
                    {labelMenuId === label.id && (
                      <div onMouseDown={e => e.stopPropagation()}
                        style={{ position: 'absolute', right: 6, top: '100%', zIndex: 200, marginTop: 2, background: 'var(--bg1)', border: '1px solid var(--b1)', borderRadius: 8, padding: 4, boxShadow: '0 4px 16px rgba(0,0,0,.15)', minWidth: 148 }}
                      >
                        <button
                          onClick={() => { setDeleteLabelConfirmId(label.id); setLabelMenuId(null); }}
                          style={{ width: '100%', textAlign: 'left', background: 'none', border: 'none', cursor: 'pointer', color: '#EF4444', fontSize: 13, padding: '6px 10px', borderRadius: 6, display: 'flex', alignItems: 'center', gap: 8 }}
                        >
                          <IconTrash size={13} /> Delete label
                        </button>
                      </div>
                    )}
                    {/* L-05: delete confirmation */}
                    {deleteLabelConfirmId === label.id && (
                      <div onMouseDown={e => e.stopPropagation()}
                        style={{ position: 'absolute', right: 6, top: '100%', zIndex: 200, marginTop: 2, background: 'var(--bg1)', border: '1px solid var(--b1)', borderRadius: 8, padding: 10, boxShadow: '0 4px 16px rgba(0,0,0,.15)', minWidth: 192 }}
                      >
                        <p style={{ fontSize: 12, color: 'var(--t1)', margin: '0 0 8px', lineHeight: 1.4 }}>Delete label and remove from all tasks?</p>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button onClick={() => handleDeleteLabel(label.id)}
                            style={{ flex: 1, background: '#EF4444', border: 'none', cursor: 'pointer', color: '#fff', fontSize: 12, padding: '5px 8px', borderRadius: 6 }}>
                            Delete
                          </button>
                          <button onClick={() => setDeleteLabelConfirmId(null)}
                            style={{ flex: 1, background: 'var(--b0)', border: 'none', cursor: 'pointer', color: 'var(--t1)', fontSize: 12, padding: '5px 8px', borderRadius: 6 }}>
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
                {/* L-01: + Add label button / inline form */}
                {!addingLabel && (
                  <button
                    onClick={() => setAddingLabel(true)}
                    style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '6px 12px', width: '100%', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--t3)', fontSize: 12, borderRadius: 6 }}
                  >
                    <IconPlus size={12} />
                    <span className="sidebar-label">Add label</span>
                  </button>
                )}
                {addingLabel && (
                  <form onSubmit={handleAddLabel} style={{ padding: '2px 12px 8px' }}>
                    <input
                      ref={labelInputRef}
                      value={newLabelName}
                      onChange={e => setNewLabelName(e.target.value)}
                      onKeyDown={e => e.key === 'Escape' && cancelAddLabel()}
                      placeholder="Label name"
                      style={{ width: '100%', padding: '6px 8px', fontSize: 13, background: 'var(--bg)', border: '1px solid var(--accent)', borderRadius: 6, color: 'var(--t1)', outline: 'none', boxSizing: 'border-box' }}
                    />
                    <div style={{ display: 'flex', gap: 4, marginTop: 6, flexWrap: 'wrap' }}>
                      {PROJECT_COLORS.map(c => (
                        <button key={c} type="button" onClick={() => setNewLabelColor(c)}
                          style={{ width: 18, height: 18, borderRadius: '50%', background: c, padding: 0, border: newLabelColor === c ? '2px solid var(--t0)' : '2px solid transparent', cursor: 'pointer', outline: 'none', boxSizing: 'border-box' }}
                        />
                      ))}
                    </div>
                    <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
                      <button type="submit" style={{ flex: 1, background: 'var(--accent)', color: '#fff', border: 'none', cursor: 'pointer', fontSize: 12, padding: '5px 8px', borderRadius: 6 }}>Add</button>
                      <button type="button" onClick={cancelAddLabel} style={{ flex: 1, background: 'var(--b0)', color: 'var(--t1)', border: 'none', cursor: 'pointer', fontSize: 12, padding: '5px 8px', borderRadius: 6 }}>Cancel</button>
                    </div>
                  </form>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* B-02 / B-03 / B-04: Footer — avatar + name + theme toggle + collapse */}
      <div style={{ padding: '8px', borderTop: '1px solid var(--b1)', display: 'flex', alignItems: 'center', gap: 6, position: 'relative' }}>

        {/* B-02 + B-03: avatar circle + dropdown */}
        <div ref={avatarRef} style={{ position: 'relative', flexShrink: 0 }}>
          <button
            onClick={() => setAvatarOpen(o => !o)}
            aria-label="User menu"
            title={user?.name}
            style={{
              width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
              background: 'linear-gradient(135deg, #7C3AED, #4F46E5)',
              border: 'none', cursor: 'pointer', padding: 0,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 11, fontWeight: 700, color: '#fff',
            }}
          >{initials}</button>

          {/* B-03: dropdown */}
          {avatarOpen && (
            <div style={{
              position: 'absolute', bottom: '100%', left: 0, marginBottom: 6,
              background: 'var(--bg1)', border: '1px solid var(--b1)',
              borderRadius: 8, padding: 4, boxShadow: '0 4px 16px rgba(0,0,0,.15)',
              zIndex: 200, minWidth: 160,
            }}>
              {user && (
                <div style={{ padding: '6px 10px 6px', borderBottom: '1px solid var(--b1)', marginBottom: 4 }}>
                  <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--t0)', margin: 0 }}>{user.name}</p>
                  <p style={{ fontSize: 11, color: 'var(--t3)', margin: 0 }}>{user.email}</p>
                </div>
              )}
              <button
                onClick={() => { logout.mutate(); setAvatarOpen(false); }}
                style={{ width: '100%', textAlign: 'left', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--t1)', fontSize: 13, padding: '6px 10px', borderRadius: 6, display: 'flex', alignItems: 'center', gap: 8 }}
              >
                <IconLogout size={14} /> Sign out
              </button>
            </div>
          )}
        </div>

        {/* B-02: user name (hidden in collapsed mode) */}
        <span className="sidebar-label" style={{ flex: 1, fontSize: 12, fontWeight: 500, color: 'var(--t1)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0 }}>
          {user?.name}
        </span>

        {/* B-04: dark mode toggle (hidden in collapsed mode) */}
        <button
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          aria-label="Toggle theme"
          title="Toggle theme"
          className="sidebar-label"
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--t2)', display: 'flex', padding: 4, borderRadius: 6, flexShrink: 0 }}
        >
          {theme === 'dark' ? <IconSun size={14} /> : <IconMoon size={14} />}
        </button>

        {/* B-02: collapse toggle (hidden in collapsed mode) */}
        <button
          onClick={collapseSidebar}
          aria-label="Toggle sidebar width"
          className="sidebar-label"
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--t2)', display: 'flex', padding: 4, borderRadius: 6, flexShrink: 0 }}
        >
          {sidebarCollapsed ? <IconChevronRight size={14} /> : <IconChevronLeft size={14} />}
        </button>
      </div>
    </aside>
  );
}
