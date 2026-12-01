import React from 'react';
import { AlertTriangle, HelpCircle, Info } from 'lucide-react';
import { Button } from './Button';

export interface DialogOptions {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'danger' | 'info' | 'warning';
  type?: 'alert' | 'confirm';
  onConfirm?: () => void;
  onCancel?: () => void;
}

interface DialogProps extends DialogOptions {
  isOpen: boolean;
  onClose: () => void;
}

export const Dialog: React.FC<DialogProps> = ({
  isOpen,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'info',
  type = 'confirm',
  onConfirm,
  onCancel,
  onClose,
}) => {
  if (!isOpen) return null;

  const handleConfirm = () => {
    if (onConfirm) onConfirm();
    onClose();
  };

  const handleCancel = () => {
    if (onCancel) onCancel();
    onClose();
  };

  const getIcon = () => {
    switch (variant) {
      case 'danger':
        return <AlertTriangle className="text-[#F43F5E]" size={22} />;
      case 'warning':
        return <AlertTriangle className="text-amber-400" size={22} />;
      default:
        return type === 'confirm' ? (
          <HelpCircle className="text-[#F43F5E]" size={22} />
        ) : (
          <Info className="text-[#10B981]" size={22} />
        );
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="w8n-dialog-title"
    >
      <div
        className="fixed inset-0"
        onClick={type === 'alert' ? handleConfirm : handleCancel}
      />
      <div className="relative w-full max-w-md bg-w8n-surface border border-w8n-borderStrong rounded-xl shadow-2xl p-6 z-10">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-lg bg-w8n-elevated border border-w8n-border flex items-center justify-center shrink-0">
            {getIcon()}
          </div>
          <div className="flex-1 min-w-0">
            <h3
              id="w8n-dialog-title"
              className="text-base font-display font-bold text-w8n-fg mb-1.5"
            >
              {title}
            </h3>
            <p className="text-sm text-w8n-secondary leading-relaxed break-words">
              {message}
            </p>
          </div>
        </div>
        <div className="flex items-center justify-end gap-2.5 mt-6">
          {type === 'confirm' && (
            <Button variant="secondary" size="sm" onClick={handleCancel}>
              {cancelText}
            </Button>
          )}
          <Button
            variant={variant === 'danger' ? 'danger' : 'primary'}
            size="sm"
            onClick={handleConfirm}
          >
            {confirmText}
          </Button>
        </div>
      </div>
    </div>
  );
};
