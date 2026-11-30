import { Component, type ErrorInfo, type ReactNode } from "react";
import { TriangleAlert } from "lucide-react";

import MuiButton from "@mui/material/Button";

import { EmptyState } from "./EmptyState";

interface ErrorBoundaryProps {
  children: ReactNode;
  /** Replaces the default recovery screen. */
  fallback?: ReactNode;
  /** Report the error (Sentry, logs). */
  onError?: (error: Error, info: ErrorInfo) => void;
}

interface ErrorBoundaryState {
  error: Error | null;
}

/**
 * Maya Kit ErrorBoundary — catches a render crash below it and shows a
 * recovery screen instead of a blank page (roadmap open item).
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    this.props.onError?.(error, info);
  }

  render(): ReactNode {
    if (!this.state.error) return this.props.children;
    if (this.props.fallback) return this.props.fallback;
    return (
      <div role="alert" style={{ minHeight: "60vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <EmptyState
          icon={TriangleAlert}
          title="Something went wrong on this page"
          description="Your data is safe. Reload to try again; if it keeps happening, contact support from Help & support."
          action={
            <MuiButton variant="contained" onClick={() => window.location.reload()}>
              Reload page
            </MuiButton>
          }
        />
      </div>
    );
  }
}
