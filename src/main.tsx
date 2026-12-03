import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { AuthProvider } from './context/AuthContext.tsx';
import { registerServiceWorker } from './lib/pwa.ts';
import './index.css';

// Permanently lock document element into dark architectural theme
if (typeof document !== 'undefined') {
  document.documentElement.classList.add('dark');
}

// Register Progressive Web App service worker for offline site access
registerServiceWorker();

interface ErrorBoundaryState {
  hasError: boolean;
}

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#07101D] text-white flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white text-slate-900 rounded-2xl p-6 space-y-4 border border-slate-200 shadow-xl">
            <h1 className="text-lg font-bold">Something went wrong</h1>
            <p className="text-sm text-slate-600">
              Please reload the page to restore your BuildSmart Kenya session.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2.5 text-sm font-semibold text-white bg-[#B8470F] hover:bg-[#9C3B0B] rounded-lg"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <AppErrorBoundary>
    <AuthProvider>
      <App />
    </AuthProvider>
  </AppErrorBoundary>
);
