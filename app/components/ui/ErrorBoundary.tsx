import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('[w8n ErrorBoundary]', error.message, errorInfo.componentStack);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen w-full flex flex-col items-center justify-center p-6 bg-w8n-canvas text-w8n-fg">
          <div className="max-w-md w-full bg-w8n-surface border border-w8n-borderStrong rounded-xl p-6 shadow-xl">
            <div className="w-10 h-10 rounded-lg bg-[#F43F5E]/15 text-[#F43F5E] flex items-center justify-center mb-4">
              <AlertTriangle size={20} />
            </div>
            <h1 className="text-lg font-display font-bold mb-1.5">
              Workspace Runtime Fault
            </h1>
            <p className="text-sm text-w8n-secondary mb-4 leading-relaxed">
              An unexpected error occurred in this tool view. No personal payload or secret keys were transmitted.
            </p>
            <div className="p-3 rounded-lg bg-w8n-canvas border border-w8n-border font-mono text-xs text-[#F43F5E] mb-5 overflow-x-auto">
              {this.state.error?.message || 'Unknown view exception'}
            </div>
            <button
              onClick={() => window.location.assign('/')}
              className="w-full h-10 rounded-lg bg-[#F43F5E] hover:bg-[#FB7185] text-white font-medium text-sm flex items-center justify-center gap-2 transition-colors"
            >
              <RotateCcw size={15} />
              Return to w8n Workspace
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
