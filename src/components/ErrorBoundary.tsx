import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'Terjadi kesalahan yang tidak terduga.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('Awi Price List runtime error:', error);
  }

  handleReload = () => {
    window.location.reload();
  };

  handleResetAndReload = () => {
    try {
      localStorage.clear();
    } catch {
      // ignore storage errors
    }
    window.location.hash = '#/';
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
            backgroundColor: '#f9d8e5',
            color: '#3b1c2a',
            fontFamily: 'Patrick Hand, cursive, sans-serif',
          }}
        >
          <div
            style={{
              maxWidth: '420px',
              width: '100%',
              backgroundColor: '#fffdf7',
              border: '2px dashed #f472a8',
              borderRadius: '20px',
              padding: '24px',
              textAlign: 'center',
              boxShadow: '0 10px 24px rgba(108,42,68,0.14)',
            }}
          >
            <h1 style={{ fontSize: '28px', color: '#c82552', margin: '0 0 8px' }}>
              Oops! Halaman sempat macet
            </h1>
            <p style={{ fontSize: '16px', margin: '0 0 12px', color: '#6c3a4f' }}>
              Tenang ya kak, coba muat ulang halaman dulu.
            </p>
            {this.state.errorMessage && (
              <p
                style={{
                  fontSize: '12px',
                  fontFamily: 'monospace',
                  backgroundColor: '#fff3f7',
                  padding: '8px 10px',
                  borderRadius: '10px',
                  wordBreak: 'break-word',
                  margin: '0 0 16px',
                }}
              >
                {this.state.errorMessage}
              </p>
            )}
            <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={this.handleReload}
                style={{
                  padding: '10px 18px',
                  borderRadius: '12px',
                  border: 'none',
                  backgroundColor: '#d9467e',
                  color: '#fff',
                  fontSize: '16px',
                  cursor: 'pointer',
                }}
              >
                Muat Ulang
              </button>
              <button
                type="button"
                onClick={this.handleResetAndReload}
                style={{
                  padding: '10px 18px',
                  borderRadius: '12px',
                  border: '1px solid #f472a8',
                  backgroundColor: '#fbd2e2',
                  color: '#3b1c2a',
                  fontSize: '16px',
                  cursor: 'pointer',
                }}
              >
                Reset &amp; Muat Ulang
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
