// Messages between engineClient (page) and engine.worker.
// Every request gets exactly one final response with the same id; a search may
// send any number of searchProgress messages before it.

export const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
export const MAX_DEPTH = 64;
export const MAX_TIME_MS = 600_000;
/** The engine reports at most min(depth, 32) moves of principal variation. */
export const MAX_PV_LENGTH = 32;

export type GameStatus =
  | 'ongoing'
  | 'checkmate' // The side to move is mated
  | 'stalemate'
  | 'draw-repetition'
  | 'draw-fifty-moves'
  | 'draw-insufficient-material';

export interface Position {
  fen: string;
  legalMoves: string[]; // UCI notation, e.g. "e2e4", "e7e8q"
  status: GameStatus;
  inCheck: boolean;
}

/** Always from White's point of view, whoever is to move. */
export type WhiteScore =
  | { kind: 'centipawns'; whiteCentipawns: number } // > 0: White is better
  | { kind: 'mate'; whiteMateIn: number }; // Moves; > 0: White mates, < 0: Black mates

export interface SearchLine {
  depth: number;
  bestMove: string;
  pv: string[]; // Principal variation in UCI, starting with bestMove; never empty
  score: WhiteScore;
  nodes: number;
  elapsedMs: number;
  nodesPerSecond: number | null; // null while too little time has passed to tell
}

export const CHESS_ERROR_CODES = [
  'unsupported', // No Worker or WebAssembly in this browser
  'load-failed',
  'api-version',
  'engine-fault',
  'bad-request',
  'not-ready',
  'invalid-fen',
  'illegal-move',
  'game-over',
  'timeout',
  'cancelled',
] as const;
export type ChessErrorCode = (typeof CHESS_ERROR_CODES)[number];

// A Record, so adding a GameStatus without listing it here fails to compile
const GAME_STATUS_KEYS: Record<GameStatus, true> = {
  ongoing: true,
  checkmate: true,
  stalemate: true,
  'draw-repetition': true,
  'draw-fifty-moves': true,
  'draw-insufficient-material': true,
};
const GAME_STATUSES: readonly string[] = Object.keys(GAME_STATUS_KEYS);

export type EngineCommand =
  | { type: 'init' }
  | { type: 'newGame' }
  | { type: 'setPosition'; fen: string; moves: string[] }
  | { type: 'applyMove'; move: string }
  | { type: 'search'; depth: number; timeMs: number };

export type EngineRequest = { requestId: number } & EngineCommand;

export type EngineReply =
  | { type: 'ready' }
  | { type: 'position'; position: Position }
  | { type: 'searchProgress'; line: SearchLine }
  | { type: 'searchResult'; line: SearchLine }
  // fatal: the worker is unusable and has to be replaced
  | { type: 'error'; code: ChessErrorCode; message: string; fatal: boolean };

export type EngineResponse = { requestId: number } & EngineReply;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isIntegerIn(value: unknown, min: number, max: number): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max;
}

export const isDepth = (value: unknown): value is number => isIntegerIn(value, 1, MAX_DEPTH);
export const isTimeMs = (value: unknown): value is number => isIntegerIn(value, 1, MAX_TIME_MS);

/** Shape only, e.g. "e2e4" or "e7e8q"; legality is the engine's business. */
export const isUciMove = (value: unknown): value is string =>
  typeof value === 'string' && /^[a-h][1-8][a-h][1-8][qrbn]?$/.test(value);

/**
 * Turns the engine's space-separated PV into a list of at most MAX_PV_LENGTH moves. The
 * engine promises a line starting with the best move; if it is not one, only that is kept.
 */
export function parsePv(text: string, bestMove: string): string[] {
  const moves = text.split(/\s+/).filter(Boolean).slice(0, MAX_PV_LENGTH);
  const valid = moves[0] === bestMove && moves.every(isUciMove);
  return valid ? moves : [bestMove];
}

function isPv(value: unknown): value is string[] {
  return (
    Array.isArray(value) &&
    value.length >= 1 &&
    value.length <= MAX_PV_LENGTH &&
    value.every(isUciMove)
  );
}

function parseCommand(data: Record<string, unknown>): EngineCommand | null {
  switch (data.type) {
    case 'init':
    case 'newGame':
      return { type: data.type };
    case 'setPosition': {
      const { fen, moves } = data;
      if (typeof fen !== 'string' || !Array.isArray(moves)) return null;
      if (!moves.every((move: unknown) => typeof move === 'string')) return null;
      return { type: 'setPosition', fen, moves };
    }
    case 'applyMove':
      return typeof data.move === 'string' ? { type: 'applyMove', move: data.move } : null;
    case 'search': {
      const { depth, timeMs } = data;
      if (!isDepth(depth) || !isTimeMs(timeMs)) return null;
      return { type: 'search', depth, timeMs };
    }
    default:
      return null;
  }
}

/** Validates a message to the worker; `command` is null if it is malformed. */
export function parseRequest(data: unknown): { requestId: number; command: EngineCommand | null } {
  if (!isRecord(data) || typeof data.requestId !== 'number') return { requestId: -1, command: null };
  return { requestId: data.requestId, command: parseCommand(data) };
}

function isPosition(value: unknown): boolean {
  if (!isRecord(value) || typeof value.fen !== 'string' || typeof value.inCheck !== 'boolean') {
    return false;
  }
  const { legalMoves, status } = value;
  return (
    typeof status === 'string' &&
    GAME_STATUSES.includes(status) &&
    Array.isArray(legalMoves) &&
    legalMoves.every((move: unknown) => typeof move === 'string')
  );
}

function isLine(value: unknown): boolean {
  if (!isRecord(value) || !isRecord(value.score)) return false;
  const { score } = value;
  const numbers = [value.depth, value.nodes, value.elapsedMs];
  return (
    numbers.every((n) => typeof n === 'number') &&
    typeof value.bestMove === 'string' &&
    isPv(value.pv) &&
    value.pv[0] === value.bestMove &&
    (value.nodesPerSecond === null || typeof value.nodesPerSecond === 'number') &&
    ((score.kind === 'centipawns' && typeof score.whiteCentipawns === 'number') ||
      (score.kind === 'mate' && typeof score.whiteMateIn === 'number'))
  );
}

/** Checks every field the client reads from a worker message. */
export function isResponse(data: unknown): data is EngineResponse {
  if (!isRecord(data) || typeof data.requestId !== 'number') return false;
  switch (data.type) {
    case 'ready':
      return true;
    case 'position':
      return isPosition(data.position);
    case 'searchProgress':
    case 'searchResult':
      return isLine(data.line);
    case 'error':
      return (
        CHESS_ERROR_CODES.some((code) => code === data.code) &&
        typeof data.message === 'string' &&
        typeof data.fatal === 'boolean'
      );
    default:
      return false;
  }
}
