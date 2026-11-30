import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Button } from './Button';

interface Props { children: ReactNode; }
interface State { hasError: boolean; }

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // Send error to server without exposing to user
    fetch('/api/error', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'React Error Boundary',
        message: error.message,
        stack: error.stack,
        componentStack: info.componentStack,
        url: window.location.href,
      }),
    }).catch(() => {});
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex-1 flex flex-col items-center justify-center bg-[#f4f4f4] dark:bg-[#0a0a0a] min-h-full px-6">
          <div className="w-12 h-12 rounded-2xl bg-[#ed2236]/10 flex items-center justify-center mb-4">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ed2236" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
          </div>
          <h2 className="text-[18px] font-[600] text-[#0f0f0f] dark:text-[#e1e1e1] mb-1">Something went wrong</h2>
          <p className="text-[13px] text-[#75757e] dark:text-[#818181] text-center mb-6">An unexpected error occurred. Please try reloading.</p>
          <Button variant="primary" onClick={() => { this.setState({ hasError: false }); window.location.reload(); }}>
            Reload App
          </Button>
        </div>
      );
    }
    return this.props.children;
  }
}
