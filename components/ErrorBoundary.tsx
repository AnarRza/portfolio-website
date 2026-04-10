"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";
import { PrettyErrorFallback } from "@/components/ui/pretty-error-fallback";

type Props = { children: ReactNode };
type State = { hasError: boolean; error: Error | null };

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("ErrorBoundary caught:", error, info.componentStack);
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-4 md:p-8">
          <PrettyErrorFallback
            title="Bir xəta baş verdi"
            message="Bu bölməni yükləmək mümkün olmadı. Yenidən cəhd edin və ya ana səhifəyə qayıdın."
            error={this.state.error}
            onRetry={this.handleRetry}
          />
        </div>
      );
    }
    return this.props.children;
  }
}
