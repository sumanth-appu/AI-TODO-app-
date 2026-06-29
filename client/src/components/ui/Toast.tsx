import { useEffect, useState } from 'react';
import { IconX, IconCheck, IconInfoCircle, IconAlertTriangle } from '@tabler/icons-react';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface ToastData {
  id:       string;
  message:  string;
  type:     ToastType;
  action?:  { label: string; onClick: () => void };
  duration: number;
}

interface Props {
  toast: ToastData;
  onRemove: (id: string) => void;
}

const icons = {
  success: IconCheck,
  error:   IconX,
  info:    IconInfoCircle,
  warning: IconAlertTriangle,
};

const colors = {
  success: 'var(--ok)',
  error:   'var(--p1c)',
  info:    'var(--accent)',
  warning: 'var(--warn)',
};

export function Toast({ toast, onRemove }: Props) {
  const [visible, setVisible] = useState(false);
  const Icon = icons[toast.type];

  useEffect(() => {
    requestAnimationFrame(() => setVisible(true));
    if (!toast.duration) return;
    const t = setTimeout(() => { setVisible(false); setTimeout(() => onRemove(toast.id), 300); }, toast.duration);
    return () => clearTimeout(t);
  }, [toast.id, toast.duration, onRemove]);

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 10,
      background: 'var(--bg2)', border: '1px solid var(--b0)',
      borderRadius: 10, padding: '10px 14px', minWidth: 260, maxWidth: 380,
      boxShadow: '0 8px 32px rgba(0,0,0,.35)',
      transform: visible ? 'translateY(0)' : 'translateY(20px)',
      opacity:   visible ? 1 : 0,
      transition: 'transform .22s ease-out, opacity .22s ease-out',
    }}>
      <Icon size={16} color={colors[toast.type]} style={{ flexShrink: 0 }} />
      <span style={{ flex: 1, fontSize: 13, color: 'var(--t0)' }}>{toast.message}</span>
      {toast.action && (
        <button
          onClick={toast.action.onClick}
          style={{ fontSize: 12, color: 'var(--accent)', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600, padding: '0 4px' }}
        >{toast.action.label}</button>
      )}
      <button onClick={() => onRemove(toast.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--t2)', padding: '0 2px' }}>
        <IconX size={12} />
      </button>
    </div>
  );
}
