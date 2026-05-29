import { Component } from 'react'

class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught:', error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return (
        <main style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '40px 20px',
          textAlign: 'center',
          fontFamily: "'Poppins', sans-serif",
        }}>
          <h1 style={{ fontSize: '2.4rem', marginBottom: '16px', color: '#1E22AA' }}>Something went wrong</h1>
          <p style={{ fontSize: '1.4rem', color: '#666', marginBottom: '24px', maxWidth: '500px' }}>
            An unexpected error occurred. Please try refreshing the page.
          </p>
          <button
            onClick={() => window.location.reload()}
            style={{
              padding: '10px 24px',
              background: '#1E22AA',
              color: 'white',
              border: 'none',
              borderRadius: '999px',
              fontSize: '1.4rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Refresh Page
          </button>
        </main>
      )
    }

    return this.props.children
  }
}

export default ErrorBoundary
