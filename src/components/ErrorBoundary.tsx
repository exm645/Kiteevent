import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected display error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Application error caught by boundary:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FBF8F1] text-[#101A3B] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#101A3B]/15 rounded-2xl p-6 text-center space-y-4 shadow-sm">
            <h1 className="text-2xl font-bold text-[#101A3B]">Something went wrong</h1>
            <p className="text-sm text-[#101A3B]/75">
              We hit a temporary issue loading the festival page. Please refresh to try again.
            </p>
            {this.state.errorMessage && (
              <p className="text-xs font-mono text-[#B91C1C] bg-[#FEE2E2]/60 rounded-lg px-3 py-2 break-words">
                {this.state.errorMessage}
              </p>
            )}
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="min-h-[44px] px-6 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold cursor-pointer"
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
