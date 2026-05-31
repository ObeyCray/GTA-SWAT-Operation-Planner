import React, { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean, error: Error | null }> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("React Error Boundary catches:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ color: 'red', padding: '20px', backgroundColor: 'black', height: '100vh', width: '100vw' }}>
          <h1>Application Crashed</h1>
          <pre style={{ whiteSpace: 'pre-wrap' }}>{this.state.error?.toString()}</pre>
        </div>
      );
    }
    return this.props.children;
  }
}

console.log("---- MAIN.TSX SCRIPT EXECUTING ----");
const rootElement = document.getElementById('root');
if (!rootElement) {
  console.error("FATAL ERROR: Could not find #root element in index.html");
} else {
  console.log("Root element found. Attempting to create React root...");
  try {
    const root = createRoot(rootElement);
    console.log("React root created successfully. Calling render()...");
    root.render(
      <StrictMode>
        <ErrorBoundary>
          <App />
        </ErrorBoundary>
      </StrictMode>
    );
    console.log("React render() called without synchronous error.");
  } catch (err) {
    console.error("FATAL ERROR during React mounting:", err);
  }
}
