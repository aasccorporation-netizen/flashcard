/**
 * ErrorBoundary - Catches React rendering errors and displays them
 * so we don't get a silent white screen.
 */
import React from 'react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('[ErrorBoundary] Caught error:', error);
    console.error('[ErrorBoundary] Component stack:', info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          padding: '40px 20px',
          maxWidth: '600px',
          margin: '40px auto',
          fontFamily: 'system-ui, sans-serif',
          color: '#1e293b',
          background: '#fef2f2',
          border: '2px solid #ef4444',
          borderRadius: '12px',
        }}>
          <h1 style={{ fontSize: '24px', fontWeight: 'bold', color: '#dc2626', marginBottom: '12px' }}>
            ⚠️ Something went wrong
          </h1>
          <p style={{ marginBottom: '16px', color: '#64748b' }}>
            The app encountered an error while rendering. Check the browser console (F12) for details.
          </p>
          <details style={{
            background: '#ffffff',
            padding: '12px',
            borderRadius: '8px',
            border: '1px solid #e2e8f0',
            cursor: 'pointer',
          }}>
            <summary style={{ fontWeight: '600', marginBottom: '8px' }}>Error details</summary>
            <pre style={{
              fontSize: '13px',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
              color: '#dc2626',
              fontFamily: 'monospace',
              margin: 0,
            }}>
              {this.state.error?.message}
              {'\n\n'}
              {this.state.error?.stack}
            </pre>
          </details>
          <button
            onClick={() => {
              this.setState({ hasError: false, error: null });
              window.location.reload();
            }}
            style={{
              marginTop: '20px',
              padding: '10px 24px',
              background: '#6366f1',
              color: '#ffffff',
              border: 'none',
              borderRadius: '8px',
              fontSize: '16px',
              fontWeight: '600',
              cursor: 'pointer',
            }}
          >
            Reload App
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
