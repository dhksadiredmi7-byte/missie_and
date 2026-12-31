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
    let display = error?.message || 'Something went wrong.';
    try {
      const parsed = JSON.parse(display) as { error?: string; operationType?: string; path?: string };
      if (parsed?.error && parsed?.operationType) {
        display = `Database ${parsed.operationType} error at ${parsed.path || 'unknown'}: ${parsed.error}`;
      }
    } catch {
      // Plain error message
    }
    return { hasError: true, errorMessage: display };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Application error caught by ErrorBoundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#F4EDE4] p-6 text-[#241A14]">
          <div className="w-full max-w-md rounded-2xl border border-[#241A14]/15 bg-[#FBF7F1] p-6 shadow-xl">
            <p className="text-xs font-semibold tracking-wider text-[#B07A45] uppercase">
              AmishGhar
            </p>
            <h1 className="mt-1 text-2xl font-bold">Something went wrong</h1>
            <p className="mt-3 text-sm leading-relaxed text-[#5F4D40]">
              {this.state.errorMessage}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 w-full rounded-xl bg-[#2A1F19] py-3 text-sm font-semibold text-[#FBF7F1] transition hover:opacity-90 cursor-pointer"
            >
              Reload app
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
