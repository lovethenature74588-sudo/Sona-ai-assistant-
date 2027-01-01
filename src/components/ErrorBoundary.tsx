import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Unexpected rendering error.',
    };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Error details are shown safely in fallback UI without dumping stack traces.
  }

  private handleReload = () => {
    window.location.reload();
  };

  private handleResetStorage = () => {
    try {
      localStorage.removeItem('sona_ai_settings_v1');
      localStorage.removeItem('sona_ai_messages_v1');
    } catch {
      // Ignore storage errors
    }
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="min-h-[100dvh] w-full bg-[#02050A] text-[#E6F4FF] flex items-center justify-center p-6">
        <div className="w-full max-w-md rounded-2xl bg-[#07101D] border border-[#00D4FF]/25 p-6 text-center space-y-4">
          <h1 className="text-lg font-semibold tracking-wide text-white">SONA AI</h1>
          <p className="text-sm text-[#8EB7D6] leading-relaxed">
            The web preview hit a runtime error and recovered safely.
          </p>
          <p className="text-xs font-mono text-[#FF9EB0] break-words">
            {this.state.message}
          </p>
          <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
            <button
              type="button"
              onClick={this.handleReload}
              className="flex-1 min-h-[42px] rounded-xl bg-[#00D4FF] text-[#02050A] text-sm font-semibold cursor-pointer"
            >
              Reload App
            </button>
            <button
              type="button"
              onClick={this.handleResetStorage}
              className="flex-1 min-h-[42px] rounded-xl bg-[#0B1728] border border-[#00D4FF]/28 text-[#BFE5FF] text-sm font-medium cursor-pointer"
            >
              Reset Local Data
            </button>
          </div>
        </div>
      </div>
    );
  }
}
