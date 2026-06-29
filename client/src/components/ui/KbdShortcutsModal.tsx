import { useEffect } from 'react';
import { IconX } from '@tabler/icons-react';

interface Props {
  onClose: () => void;
}

const SHORTCUTS: { keys: string[]; desc: string }[] = [
  { keys: ['Q'],           desc: 'Add task (from any page)' },
  { keys: ['Ctrl', 'K'],   desc: 'Open search' },
  { keys: ['/'],           desc: 'Open search' },
  { keys: ['Ctrl', '/'],   desc: 'Keyboard shortcuts' },
  { keys: ['E'],           desc: 'Edit task title (detail panel)' },
  { keys: ['Enter'],       desc: 'Save task / select search result' },
  { keys: ['Ctrl', '↵'],  desc: 'Save task (from description field)' },
  { keys: ['↑', '↓'],    desc: 'Navigate search results' },
  { keys: ['Esc'],         desc: 'Close panel / overlay' },
];

export function KbdShortcutsModal({ onClose }: Props) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { onClose(); return; }
      if ((e.ctrlKey || e.metaKey) && e.key === '/') { e.preventDefault(); onClose(); }
    };
    document.addEventListener('keydown', h);
    return () => document.removeEventListener('keydown', h);
  }, [onClose]);

  return (
    <div
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.6)', zIndex: 400, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}
      onClick={onClose}
    >
      <div
        style={{ background: 'var(--bg1)', border: '1px solid var(--b0)', borderRadius: 14, padding: '20px 24px', width: '100%', maxWidth: 420, boxShadow: '0 24px 64px rgba(0,0,0,.5)' }}
        onClick={e => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h2 style={{ margin: 0, fontSize: 15, fontWeight: 600, color: 'var(--t0)' }}>Keyboard Shortcuts</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--t2)', display: 'flex', padding: 4 }}>
            <IconX size={16} />
          </button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {SHORTCUTS.map(({ keys, desc }) => (
            <div key={desc} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 13, color: 'var(--t1)' }}>{desc}</span>
              <div style={{ display: 'flex', gap: 4 }}>
                {keys.map(k => (
                  <kbd
                    key={k}
                    style={{ fontSize: 11, color: 'var(--t1)', background: 'var(--b1)', border: '1px solid var(--b0)', borderRadius: 4, padding: '2px 6px', fontFamily: 'inherit' }}
                  >
                    {k}
                  </kbd>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
