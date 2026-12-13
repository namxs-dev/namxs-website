import { Component, lazy, Suspense, useState } from 'react';
import type { ReactNode } from 'react';

// A fresh lazy() per attempt: React keeps a rejected import, so reusing one never retries
const loadPanel = () => lazy(() => import('../chess/ui/ChessPanel'));

interface BoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}

/** Keeps a failed chunk load (offline, or a stale tab after a deploy) inside the Chess tab. */
class Boundary extends Component<BoundaryProps, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

interface ChessTabProps {
  benchRequested: boolean; // Kept until the panel has loaded and shown it
  onBenchShown: () => void;
}

/** The Chess tab content, loaded on first open. */
export default function ChessTab({ benchRequested, onBenchShown }: ChessTabProps) {
  const [attempt, setAttempt] = useState(() => ({ count: 0, Panel: loadPanel() }));
  const { Panel } = attempt;

  // Browsers may keep a failed module import (and a stale chunk 404s after a deploy), so a
  // second failure also offers a full reload
  const retried = attempt.count > 0;
  const failed = (
    <div className="sm:col-span-12 flex flex-wrap items-center gap-3 rounded-[1.25rem] border border-[#1f3c5c]/25 bg-[#f4ebde] px-4 py-3 text-sm text-[#1f3c5c]">
      <p className="m-0 min-w-0 flex-1">
        {retried
          ? 'The chess board still could not be loaded. Reloading the page usually fixes this.'
          : 'The chess board could not be loaded. Check your connection and try again.'}
      </p>
      <button type="button" onClick={() => setAttempt((a) => ({ count: a.count + 1, Panel: loadPanel() }))}
        className="rounded-full border border-[#1f3c5c] px-4 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f3c5c]">
        Retry
      </button>
      {retried && (
        <button type="button" onClick={() => location.reload()}
          className="rounded-full border border-[#1f3c5c] px-4 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f3c5c]">
          Reload page
        </button>
      )}
    </div>
  );

  return (
    <Boundary key={attempt.count} fallback={failed}>
      <Suspense fallback={<p role="status" className="sm:col-span-12 text-sm text-[#1f3c5c]">Loading chess…</p>}>
        <Panel benchRequested={benchRequested} onBenchShown={onBenchShown} />
      </Suspense>
    </Boundary>
  );
}
