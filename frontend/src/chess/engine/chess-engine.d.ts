/**
 * Types for the emitted `chess-engine.js` (CMake target `chess_wasm`).
 * The contract of every `_chess_*` function is documented in include/engine_api.h.
 * Enums are literal types because a declaration file has no runtime values.
 */

/** Pointer into WebAssembly memory; 0 is NULL. */
export type Pointer = number;

/**
 * -1 NULL_HANDLE, -2 INVALID_ARGUMENT, -3 INVALID_FEN, -4 ILLEGAL_MOVE,
 * -5 INVALID_WEIGHTS, -6 BUSY, -7 GAME_OVER, -8 INTERNAL
 */
export type ChessError = -1 | -2 | -3 | -4 | -5 | -6 | -7 | -8;

/** 0 is OK. */
export type ChessResult = 0 | ChessError;

/** 0 ONGOING, 1 CHECKMATE, 2 STALEMATE, 3 DRAW_REPETITION, 4 DRAW_FIFTY_MOVES */
export type ChessStatus = 0 | 1 | 2 | 3 | 4;

/**
 * Called after each completed depth; the last call is the final result.
 * `scoreCp` and `mate` are from the point of view of the side to move in the searched
 * position, not White's. `mate` is in moves: > 0 the side to move mates, < 0 it is
 * mated, 0 no mate (only then is `scoreCp` meaningful).
 * `pv` is the principal variation: space-separated UCI moves, legal in sequence from the
 * searched position, starting with `bestMove` and at most min(depth, 32) moves long.
 * Read `bestMove` and `pv` with UTF8ToString before returning; both are freed afterwards.
 *
 * Must not throw: wrap the whole body in try/catch. An escaping exception skips the
 * engine's cleanup and leaves the handle BUSY (-6) for good; the only recovery is to
 * terminate the worker and start again.
 */
export type ChessSearchCallback = (
  userData: Pointer,
  depth: number,
  scoreCp: number,
  mate: number,
  nodes: number,
  elapsedMs: number,
  bestMove: Pointer,
  pv: Pointer,
) => void;

/** The `addFunction` signature matching ChessSearchCallback (API version 2). */
export type ChessSearchCallbackSignature = "viiiiddii";

export type CCallArgType = "number" | "string";

export interface ChessEngineModule {
  _malloc(size: number): Pointer;
  _free(pointer: Pointer): void;

  /** 2 for these declarations (the search callback takes `pv`). */
  _chess_api_version(): number;
  /** `ttMb` is clamped to 1..256. */
  _chess_create(ttMb: number): Pointer;
  /** Ignored (not deferred) while `_chess_search` runs; call it after that returns. */
  _chess_destroy(engine: Pointer): void;
  _chess_new_game(engine: Pointer): ChessResult;
  /** Takes a C string; `ccall` with a "string" argument is easier. */
  _chess_set_fen(engine: Pointer, fen: Pointer): ChessResult;
  /** Takes a C string; `ccall` with a "string" argument is easier. */
  _chess_apply_move(engine: Pointer, uciMove: Pointer): ChessResult;
  _chess_load_weights(engine: Pointer, data: Pointer, size: number): ChessResult;
  /** Valid until the next call with this engine; copy it with UTF8ToString. */
  _chess_fen(engine: Pointer): Pointer;
  /** Space-separated UCI moves, "" if none. Same lifetime as `_chess_fen`. */
  _chess_legal_moves(engine: Pointer): Pointer;
  _chess_status(engine: Pointer): ChessStatus | ChessError;
  _chess_in_check(engine: Pointer): 0 | 1 | ChessError;
  /** Blocks the worker. `depth` is clamped to 1..64; `timeMs` <= 0 means no limit. */
  _chess_search(
    engine: Pointer,
    depth: number,
    timeMs: number,
    onDepth: Pointer,
    userData: Pointer,
  ): ChessResult;

  /** Names omit the leading underscore, e.g. ccall("chess_set_fen", ...). */
  ccall(
    name: string,
    returns: "number",
    argTypes: CCallArgType[],
    args: (number | string)[],
  ): number;
  ccall(
    name: string,
    returns: "string",
    argTypes: CCallArgType[],
    args: (number | string)[],
  ): string;
  ccall(
    name: string,
    returns: null,
    argTypes: CCallArgType[],
    args: (number | string)[],
  ): void;

  UTF8ToString(pointer: Pointer): string;
  /** Returns a function pointer usable as `onDepth`; release it with removeFunction. */
  addFunction(callback: ChessSearchCallback, signature: ChessSearchCallbackSignature): Pointer;
  removeFunction(pointer: Pointer): void;
  /** Re-read after any call that may allocate: memory growth replaces the view. */
  readonly HEAPU8: Uint8Array;
}

export interface ChessEngineModuleOptions {
  /** Resolves the URL of chess-engine.wasm, e.g. to a bundler asset URL. */
  locateFile?(path: string, scriptDirectory: string): string;
  /** Receives the reason if the module aborts; it is unusable afterwards. */
  onAbort?(reason: unknown): void;
}

/** Instantiates the module. Only works inside a (module) Web Worker. */
export default function createChessEngine(
  options?: ChessEngineModuleOptions,
): Promise<ChessEngineModule>;
