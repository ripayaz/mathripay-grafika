import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export default class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'Terjadi kesalahan sistem.' };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      let friendly = this.state.message;
      try {
        const parsed = JSON.parse(this.state.message);
        if (parsed && parsed.error) {
          friendly = `Koneksi database Firebase mengalami kendala (${parsed.operationType || 'operasi'}): ${parsed.error}`;
        }
      } catch {
        // use plain message
      }

      return (
        <div className="mx-auto my-12 max-w-lg rounded-2xl border border-[var(--danger)]/40 bg-[var(--surface)] p-6 text-center space-y-4">
          <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--danger)]/10 text-[var(--danger)]">
            <AlertTriangle size={22} />
          </div>
          <h2 className="font-display text-xl font-bold text-[var(--ink)]">
            Terjadi Gangguan Aplikasi
          </h2>
          <p className="text-xs leading-relaxed text-[var(--muted)]">{friendly}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-fg)] hover:opacity-90"
          >
            <RefreshCw size={14} />
            Muat Ulang Halaman
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
