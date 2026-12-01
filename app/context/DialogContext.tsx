import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Dialog } from '../components/ui/Dialog';

interface DialogContextType {
  showDialog: (
    title: string,
    message: string,
    variant?: 'info' | 'danger' | 'warning'
  ) => void;
  hideDialog: () => void;
}

const DialogContext = createContext<DialogContextType | undefined>(undefined);

export const DialogProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [variant, setVariant] = useState<'info' | 'danger' | 'warning'>('info');

  const showDialog = (
    titleText: string,
    messageText: string,
    dialogVariant: 'info' | 'danger' | 'warning' = 'info'
  ) => {
    setTitle(titleText);
    setMessage(messageText);
    setVariant(dialogVariant);
    setIsOpen(true);
  };

  const hideDialog = () => {
    setIsOpen(false);
  };

  return (
    <DialogContext.Provider value={{ showDialog, hideDialog }}>
      {children}
      {isOpen && (
        <Dialog
          isOpen={isOpen}
          title={title}
          message={message}
          onClose={hideDialog}
          variant={variant}
          type="alert"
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
