import { useNavigate } from 'react-router-dom';
import { IconFolder, IconChevronRight } from '@tabler/icons-react';
import { useProjects } from '@/hooks/useProjects';

export function ProjectsList() {
  const navigate = useNavigate();
  const { data: projects = [], isLoading } = useProjects();

  return (
    <div style={{ padding: '20px 24px 80px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
        <IconFolder size={18} color="var(--accent)" />
        <h1 style={{ fontSize: 18, fontWeight: 600, color: 'var(--t0)' }}>Projects</h1>
      </div>

      {isLoading && (
        <p style={{ color: 'var(--t2)', fontSize: 13 }}>Loading…</p>
      )}

      {!isLoading && projects.length === 0 && (
        <p style={{ color: 'var(--t2)', fontSize: 13 }}>No projects yet.</p>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {projects.map(p => (
          <button
            key={p.id}
            onClick={() => navigate(`/projects/${p.id}`)}
            style={{
              display: 'flex', alignItems: 'center', gap: 12,
              padding: '14px 16px', borderRadius: 10,
              background: 'var(--bg1)', border: '1px solid var(--b1)',
              cursor: 'pointer', textAlign: 'left', width: '100%',
            }}
          >
            <span style={{ width: 12, height: 12, borderRadius: '50%', background: p.color, flexShrink: 0 }} />
            <span style={{ flex: 1, fontSize: 14, fontWeight: 500, color: 'var(--t0)' }}>{p.name}</span>
            {p._count != null && (
              <span style={{ fontSize: 12, color: 'var(--t2)', marginRight: 4 }}>{p._count.tasks}</span>
            )}
            <IconChevronRight size={16} color="var(--t3)" />
          </button>
        ))}
      </div>
    </div>
  );
}
