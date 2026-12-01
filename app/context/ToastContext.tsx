import React, { createContext, useContext, useState, useCallback } from 'react';
import { Toast, ToastMessage, ToastType } from '../components/ui/Toast';

interface ToastContextType {
  showToast: (message: string, type?: ToastType) => void;
  toast: (type: ToastType, title: string, message?: string) => void;
  success: (title: string, message?: string) => void;
  error: (title: string, message?: string) => void;
  info: (title: string, message?: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, type: ToastType = 'info') => {
      const rand = new Uint32Array(1);
      window.crypto.getRandomValues(rand);
      const id = `${Date.now()}-${rand[0].toString(36)}`;
      setToasts((prev) => [...prev, { id, message, type }]);
    },
    []
  );

  const addLegacyToast = useCallback(
    (type: ToastType, title: string, message?: string) => {
      showToast(message ? `${title}: ${message}` : title, type);
    },
    [showToast]
  );

  const value: ToastContextType = {
    showToast,
    toast: addLegacyToast,
    success: (t: string, m?: string) => addLegacyToast('success', t, m),
    error: (t: string, m?: string) => addLegacyToast('error', t, m),
    info: (t: string, m?: string) => addLegacyToast('info', t, m),
  };

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="fixed bottom-16 lg:bottom-5 right-4 z-[100] flex flex-col gap-2 pointer-events-none">
        {toasts.map((t) => (
          <Toast key={t.id} toast={t} onDismiss={removeToast} />
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used within a ToastProvider');
  return context;
};
