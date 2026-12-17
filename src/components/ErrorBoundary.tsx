import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected interface error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('[AVOR ErrorBoundary]', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F9F7F3] text-[#3A2C26] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[#F9F7F3] border border-[#D7C2A8] p-6 space-y-4 shadow-[0_20px_50px_rgba(58,44,38,0.08)]">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8B6F63]">
              AVOR Studio Notice
            </p>
            <h1 className="text-lg font-semibold text-[#3A2C26]">Something interrupted this view</h1>
            <p className="text-xs text-[#3A2C26]/70 leading-relaxed">
              {this.state.message.startsWith('{')
                ? 'Cloud sync permissions need verification with your authorized owner Google account.'
                : this.state.message}
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.reload();
              }}
              className="px-5 py-2.5 bg-[#3A2C26] text-[#F9F7F3] text-xs font-semibold uppercase tracking-wider hover:bg-[#8B6F63] transition-colors cursor-pointer"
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
