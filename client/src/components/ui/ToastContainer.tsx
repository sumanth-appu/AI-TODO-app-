import { useState, useCallback, useRef, createContext, useContext } from 'react';
import { Toast, type ToastData, type ToastType } from './Toast';
import { useUiStore } from '@/store/uiStore';

interface ToastContextValue {
  showToast: (message: string, type?: ToastType, action?: ToastData['action'], duration?: number) => void;
}

const ToastContext = createContext<ToastContextValue>({ showToast: () => {} });

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastData[]>([]);
  const setLastUndoAction = useUiStore(s => s.setLastUndoAction);
  const undoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((
    message: string,
    type: ToastType = 'info',
    action?: ToastData['action'],
    duration?: number,
  ) => {
    const d = duration ?? (action ? 5000 : type === 'error' ? 0 : 4000);
    const id = Math.random().toString(36).slice(2);
    setToasts(prev => [...prev, { id, message, type, action, duration: d }]);
    if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
    if (action) {
      setLastUndoAction(action.onClick);
      undoTimerRef.current = setTimeout(() => setLastUndoAction(null), 5000);
    } else {
      setLastUndoAction(null);
    }
  }, [setLastUndoAction]);

  const remove = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="toast-stack">
        {toasts.map(t => <Toast key={t.id} toast={t} onRemove={remove} />)}
      </div>
    </ToastContext.Provider>
  );
}
