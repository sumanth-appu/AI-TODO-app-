import { IconList, IconLayoutKanban } from '@tabler/icons-react';
import { useUiStore } from '@/store/uiStore';

interface Props {
  title:    string;
  icon:     React.ReactNode;
  count?:   number;
}

export function ViewHeader({ title, icon, count }: Props) {
  const { viewMode, setViewMode } = useUiStore();

  return (
    <div style={{ display: 'flex', alignItems: 'center', marginBottom: 20, gap: 10 }}>
      <span style={{ color: 'var(--accent)' }}>{icon}</span>
      <h1 style={{ fontSize: 20, fontWeight: 700, color: 'var(--t0)', flex: 1 }}>{title}</h1>
      {count !== undefined && (
        <span style={{ fontSize: 12, color: 'var(--t2)', background: 'var(--b2)', padding: '2px 9px', borderRadius: 20 }}>
          {count}
        </span>
      )}
      {/* List / Kanban toggle */}
      <div style={{ display: 'flex', gap: 2, background: 'var(--bg2)', border: '1px solid var(--b1)', borderRadius: 8, padding: 3 }}>
        {[
          { mode: 'list'   as const, Icon: IconList },
          { mode: 'kanban' as const, Icon: IconLayoutKanban },
        ].map(({ mode, Icon }) => (
          <button
            key={mode}
            onClick={() => setViewMode(mode)}
            title={mode}
            style={{
              background:  viewMode === mode ? 'var(--accent)' : 'transparent',
              border:      'none', borderRadius: 6, padding: '4px 8px', cursor: 'pointer',
              color:       viewMode === mode ? '#fff' : 'var(--t2)', display: 'flex',
              transition:  'background .15s',
            }}
          >
            <Icon size={14} />
          </button>
        ))}
      </div>
    </div>
  );
}
