import type { ReactNode } from 'react';

interface EmptyStateProps {
  icon:      ReactNode;
  message:   string;
  ctaLabel?: string;
  onCta?:    () => void;
}

export function EmptyState({ icon, message, ctaLabel, onCta }: EmptyStateProps) {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', padding: '60px 24px', gap: 12,
    }}>
      <div style={{ opacity: 0.35, display: 'flex' }}>{icon}</div>
      <p style={{ fontSize: 14, color: 'var(--t2)', margin: 0, textAlign: 'center' }}>{message}</p>
      {ctaLabel && onCta && (
        <button
          onClick={onCta}
          style={{
            marginTop: 4, fontSize: 13, color: 'var(--accent)',
            background: 'none', border: '1px solid var(--accent)',
            borderRadius: 8, padding: '7px 16px', cursor: 'pointer',
          }}
        >
          {ctaLabel}
        </button>
      )}
    </div>
  );
}
