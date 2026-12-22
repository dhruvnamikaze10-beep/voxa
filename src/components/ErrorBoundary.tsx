import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}
interface State {
  error: Error | null;
}

/** Catches render crashes so one broken screen never blanks the whole app. */
export default class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Voxa crashed:', error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="overlay" role="alert">
        <div className="modal stack">
          <div style={{ fontSize: '2.5rem' }} aria-hidden="true">
            🙈
          </div>
          <h2>Something went wrong</h2>
          <p className="muted">Your progress is saved. Reload to keep learning.</p>
          <p className="muted" style={{ fontSize: 'var(--fs-xs)' }}>
            {this.state.error.message}
          </p>
          <button type="button" className="btn btn-primary btn-block" onClick={() => location.assign('/learn')}>
            Reload Voxa
          </button>
        </div>
      </div>
    );
  }
}
