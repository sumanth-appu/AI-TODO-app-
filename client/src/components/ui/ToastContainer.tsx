import { useState, useCallback, createContext, useContext } from 'react';
import { Toast, type ToastData, type ToastType } from './Toast';

interface ToastContextValue {
  showToast: (message: string, type?: ToastType, action?: ToastData['action'], duration?: number) => void;
}

const ToastContext = createContext<ToastContextValue>({ showToast: () => {} });

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastData[]>([]);

  const showToast = useCallback((
    message: string,
    type: ToastType = 'info',
    action?: ToastData['action'],
    duration?: number,
  ) => {
    const d = duration ?? (action ? 5000 : type === 'error' ? 0 : 4000);
    const id = Math.random().toString(36).slice(2);
    setToasts(prev => [...prev, { id, message, type, action, duration: d }]);
  }, []);

  const remove = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div style={{ position: 'fixed', bottom: 80, left: '50%', transform: 'translateX(-50%)', zIndex: 9999, display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'center' }}>
        {toasts.map(t => <Toast key={t.id} toast={t} onRemove={remove} />)}
      </div>
    </ToastContext.Provider>
  );
}
