import React, { createContext, useContext, useState, ReactNode } from 'react';
import { KacDialog } from '../components/ui/Dialog';

interface DialogContextType {
  showDialog: (title: string, message: string, type?: 'info' | 'error' | 'success') => void;
  hideDialog: () => void;
}

const DialogContext = createContext<DialogContextType | undefined>(undefined);

export const DialogProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [type, setType] = useState<'info' | 'error' | 'success'>('info');

  const showDialog = (title: string, message: string, type: 'info' | 'error' | 'success' = 'info') => {
    setTitle(title);
    setMessage(message);
    setType(type);
    setIsOpen(true);
  };

  const hideDialog = () => {
    setIsOpen(false);
  };

  return (
    <DialogContext.Provider value={{ showDialog, hideDialog }}>
      {children}
      {isOpen && (
        <KacDialog
          isOpen={isOpen}
          title={title}
          message={message}
          onClose={hideDialog}
          type={type}
        />
      )}
    </DialogContext.Provider>
  );
};

export const useDialog = () => {
  const context = useContext(DialogContext);
  if (context === undefined) {
    throw new Error('useDialog must be used within a DialogProvider');
  }
  return context;
};
