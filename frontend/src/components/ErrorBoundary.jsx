import PropTypes from "prop-types";
import { Component } from "react";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error("ErrorBoundary caught an error:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-950 text-white">
          <div className="container mx-auto px-4 py-20 text-center">
            <div className="inline-flex w-full max-w-2xl flex-col items-center gap-6 rounded-[32px] border border-white/10 bg-slate-900/90 p-10 shadow-glow">
              <h1 className="text-4xl font-semibold">Something went wrong</h1>
              <p className="max-w-xl text-slate-400">An unexpected error occurred while loading the dashboard. Please refresh or contact support if the issue persists.</p>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="rounded-3xl bg-emerald-500 px-6 py-3 text-sm font-semibold text-slate-950 hover:bg-emerald-400 transition"
              >
                Reload page
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

ErrorBoundary.propTypes = {
  children: PropTypes.node.isRequired,
};
