import type { ChessErrorCode, Position, SearchLine } from './protocol';

export type BackendState =
  | { status: 'idle' } // Not started, or disposed
  | { status: 'loading' } // First start, or a restart through init()
  | { status: 'ready' } // Also while an aborted search is being cleaned up
  | { status: 'thinking' }
  | { status: 'unavailable'; error: ChessError } // Cannot run here: show a fallback
  // Stopped after having worked. init() restarts it with the same game; if that fails too,
  // dispose() first to give the game up
  | { status: 'failed'; error: ChessError };

export interface SearchOptions {
  depth: number; // Integer, 1 to MAX_DEPTH
  timeMs: number; // Integer, 1 to MAX_TIME_MS
  onProgress?: (line: SearchLine) => void; // After every completed depth
}

export interface SearchResult extends SearchLine {
  /** True if the search was cut off and this is its last completed depth. */
  partial: boolean;
}

export class ChessError extends Error {
  readonly code: ChessErrorCode;

  constructor(code: ChessErrorCode, message: string) {
    super(message);
    this.name = 'ChessError';
    this.code = code;
  }
}

/**
 * Something that can hold one game and search it. Every promise rejects with a ChessError.
 * newGame, setPosition, applyMove and search abort a search in progress. newGame and
 * setPosition also reject any other unanswered request, with code 'cancelled'.
 */
export interface ChessBackend {
  /** The same object until the state changes, so it suits useSyncExternalStore. */
  getState(): BackendState;
  subscribe(listener: () => void): () => void;

  /** Starts (or restarts) the backend. Safe to call repeatedly. */
  init(): Promise<void>;
  newGame(): Promise<Position>;
  /** Pass the moves played since `fen`, so that repetitions are recognised. */
  setPosition(fen: string, moves?: string[]): Promise<Position>;
  applyMove(move: string): Promise<Position>;
  search(options: SearchOptions): Promise<SearchResult>;
  /** Rejects a search in progress with code 'cancelled'; the game is kept. */
  cancel(): void;
  /** Releases everything and forgets the game. Idempotent; init() starts afresh. */
  dispose(): void;
}
