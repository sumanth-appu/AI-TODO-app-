import { useState, useRef, useEffect } from 'react';
import { IconFlag } from '@tabler/icons-react';
import type { Priority } from '@/types';

const OPTIONS: { value: Priority; label: string; color: string }[] = [
  { value: 'P1',   label: 'P1 Urgent',   color: 'var(--p1c)' },
  { value: 'P2',   label: 'P2 High',     color: 'var(--p2c)' },
  { value: 'P3',   label: 'P3 Medium',   color: 'var(--p3c)' },
  { value: 'NONE', label: 'No Priority', color: 'var(--t3)'  },
];

const CHIP_LABEL: Record<Priority, string> = {
  P1: 'P1 Urgent', P2: 'P2 High', P3: 'P3 Medium', NONE: 'Priority',
};

interface Props {
  value:    Priority;
  onChange: (p: Priority) => void;
}

export function PriorityPicker({ value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const h = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [open]);

  const activeColor = OPTIONS.find(o => o.value === value)?.color ?? 'var(--t3)';
  const isActive    = value !== 'NONE';

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        style={{
          display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, whiteSpace: 'nowrap',
          background: isActive ? 'var(--b1)' : 'transparent',
          border: `1px solid ${isActive ? activeColor : 'var(--b1)'}`,
          borderRadius: 6, padding: '3px 8px', cursor: 'pointer',
          color: isActive ? activeColor : 'var(--t2)',
        }}
      >
        <IconFlag size={11} color={activeColor} />
        🚩 {CHIP_LABEL[value]}
      </button>

      {open && (
        <div
          style={{
            position: 'absolute', top: '100%', left: 0, marginTop: 4,
            background: 'var(--bg1)', border: '1px solid var(--b1)',
            borderRadius: 8, boxShadow: '0 4px 12px rgba(0,0,0,.15)',
            zIndex: 100, minWidth: 150, padding: 4,
          }}
          onMouseDown={e => e.stopPropagation()}
        >
          {OPTIONS.map(opt => (
            <button
              key={opt.value}
              type="button"
              onClick={() => { onChange(opt.value); setOpen(false); }}
              style={{
                width: '100%', textAlign: 'left', background: 'none', border: 'none',
                cursor: 'pointer', padding: '6px 10px', borderRadius: 6,
                display: 'flex', alignItems: 'center', gap: 8,
              }}
              onMouseEnter={e => (e.currentTarget.style.background = 'var(--b1)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'none')}
            >
              <IconFlag size={12} color={opt.color} />
              <span style={{ flex: 1, fontSize: 13, color: 'var(--t0)' }}>{opt.label}</span>
              {value === opt.value && (
                <span style={{ fontSize: 13, color: opt.color }}>✓</span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
