import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { IconSearch, IconX } from '@tabler/icons-react';
import { useUiStore } from '@/store/uiStore';
import { useTasks } from '@/hooks/useTasks';
import { useProjects } from '@/hooks/useProjects';
import { formatDueDate, isOverdue } from '@/lib/dateUtils';

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

function highlightMatch(text: string, query: string): React.ReactNode {
  if (!query) return text;
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <mark style={{ background: 'var(--accent)', color: '#fff', borderRadius: 2, padding: '0 2px', fontStyle: 'normal' }}>
        {text.slice(idx, idx + query.length)}
      </mark>
      {text.slice(idx + query.length)}
    </>
  );
}

export function SearchOverlay() {
  const { searchOpen, closeSearch, openTask } = useUiStore();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const debouncedQ = useDebounce(q, 300);

  const { data: results }          = useTasks({ q: debouncedQ || undefined });
  const { data: allProjects = [] } = useProjects();
  const filteredProjects = debouncedQ.length >= 2
    ? allProjects.filter(p => p.name.toLowerCase().includes(debouncedQ.toLowerCase()))
    : [];

  const taskCount    = results?.length ?? 0;
  const totalResults = taskCount + filteredProjects.length;

  useEffect(() => { setHighlightedIndex(-1); }, [debouncedQ]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') { e.preventDefault(); /* opened by Navbar */ }
      if (e.key === 'Escape') closeSearch();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [closeSearch]);

  useEffect(() => { if (!searchOpen) setQ(''); }, [searchOpen]);

  if (!searchOpen) return null;

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex(i => Math.min(i + 1, totalResults - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex(i => Math.max(i - 1, -1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (highlightedIndex >= 0 && highlightedIndex < taskCount && results) {
        openTask(results[highlightedIndex].id);
        closeSearch();
      } else if (highlightedIndex >= taskCount && filteredProjects.length > 0) {
        navigate(`/projects/${filteredProjects[highlightedIndex - taskCount].id}`);
        closeSearch();
      }
    }
  };

  return (
    <div
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.6)', zIndex: 200, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '80px 16px 16px' }}
      onClick={closeSearch}
    >
      <div
        style={{ width: '100%', maxWidth: 560, background: 'var(--bg1)', border: '1px solid var(--b0)', borderRadius: 14, overflow: 'hidden', boxShadow: '0 24px 64px rgba(0,0,0,.5)' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Input */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px', borderBottom: '1px solid var(--b1)' }}>
          <IconSearch size={16} color="var(--t2)" />
          <input
            autoFocus
            value={q}
            onChange={e => setQ(e.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder="Search tasks…"
            style={{ flex: 1, background: 'none', border: 'none', outline: 'none', color: 'var(--t0)', fontSize: 15 }}
          />
          {q && <button onClick={() => setQ('')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--t2)', display: 'flex' }}><IconX size={14} /></button>}
        </div>

        {/* Results */}
        <div style={{ maxHeight: 360, overflowY: 'auto', padding: '8px 0' }}>
          {/* G-05: Unified empty state — no tasks AND no projects */}
          {debouncedQ.length >= 2 && totalResults === 0 && (
            <p style={{ padding: '16px 20px', color: 'var(--t2)', fontSize: 13 }}>No results for "{debouncedQ}"</p>
          )}

          {/* TASKS section */}
          {results && results.length > 0 && (
            <>
              {filteredProjects.length > 0 && (
                <p style={{ fontSize: 10, fontWeight: 700, color: 'var(--t3)', padding: '4px 16px 2px', letterSpacing: '.08em', textTransform: 'uppercase', margin: 0 }}>Tasks</p>
              )}
              {results.map((t, idx) => (
                <button
                  key={t.id}
                  onClick={() => { openTask(t.id); closeSearch(); }}
                  style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%', padding: '10px 16px', background: idx === highlightedIndex ? 'var(--b2)' : 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'var(--b2)')}
                  onMouseLeave={e => (e.currentTarget.style.background = idx === highlightedIndex ? 'var(--b2)' : 'none')}
                >
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: 13, color: 'var(--t0)', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', margin: 0 }}>
                      {highlightMatch(t.title, debouncedQ)}
                    </p>
                    <div style={{ display: 'flex', gap: 8, marginTop: 2 }}>
                      {t.project && <span style={{ fontSize: 11, color: 'var(--t2)' }}>{t.project.name}</span>}
                      {t.dueDate && <span style={{ fontSize: 11, color: isOverdue(t.dueDate) ? 'var(--p1c)' : 'var(--t3)' }}>{formatDueDate(t.dueDate)}</span>}
                    </div>
                  </div>
                </button>
              ))}
            </>
          )}

          {/* G-01: PROJECTS section */}
          {filteredProjects.length > 0 && (
            <>
              <p style={{ fontSize: 10, fontWeight: 700, color: 'var(--t3)', padding: '4px 16px 2px', letterSpacing: '.08em', textTransform: 'uppercase', margin: 0 }}>Projects</p>
              {filteredProjects.map((p, projIdx) => {
                const globalIdx = taskCount + projIdx;
                return (
                <button
                  key={p.id}
                  onClick={() => { navigate(`/projects/${p.id}`); closeSearch(); }}
                  style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%', padding: '10px 16px', background: globalIdx === highlightedIndex ? 'var(--b2)' : 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'var(--b2)')}
                  onMouseLeave={e => (e.currentTarget.style.background = globalIdx === highlightedIndex ? 'var(--b2)' : 'none')}
                >
                  <span style={{ width: 10, height: 10, borderRadius: '50%', background: p.color, flexShrink: 0 }} />
                  <span style={{ fontSize: 13, color: 'var(--t0)', fontWeight: 500 }}>{highlightMatch(p.name, debouncedQ)}</span>
                </button>
                );
              })}
            </>
          )}

          {!debouncedQ && (
            <p style={{ padding: '16px 20px', color: 'var(--t3)', fontSize: 12 }}>Type to search tasks…</p>
          )}
        </div>
        {/* G-03: Hint bar — visible when results are present */}
        {totalResults > 0 && (
          <div style={{ padding: '8px 16px', borderTop: '1px solid var(--b1)' }}>
            <span style={{ fontSize: 11, color: 'var(--t2)' }}>↑↓ Navigate · Enter Select · Esc Close</span>
          </div>
        )}
      </div>
    </div>
  );
}
