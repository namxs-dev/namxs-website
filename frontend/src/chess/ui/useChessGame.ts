import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { ChessError } from '../backend';
import type { BackendState } from '../backend';
import { bookMove, openingName } from '../book';
import { EngineClient } from '../engineClient';
import { START_FEN } from '../protocol';
import type { Position, SearchLine } from '../protocol';
import { COLOUR_NAMES, looksLikeFen, sideToMove, toSan } from './fen';
import type { Colour } from './fen';
import { paceDelay } from './pace';
import { pvToSan } from './pv';
import { saveGame, savedGame } from './savedGame';
import type { SavedGame } from './savedGame';
import { appendLine } from './searchLog';
import { pliesToTakeBack } from './takeBack';
import { useBenchmark } from './useBenchmark';

export const SEARCH_TIME_MS = 3000;
export const DEFAULT_DEPTH = 5;
// Never echoes the rejected text, which can be long
const INVALID_FEN = 'That is not a valid FEN.';

export interface PlayedMove {
  uci: string;
  san: string;
}

interface Game {
  token: number; // The generation this game belongs to
  startFen: string;
  position: Position | null;
  history: PlayedMove[];
}

/**
 * A search line, with its best move and the start of its principal variation also in SAN,
 * for the position the search ran on (`rootFen`).
 */
export type TelemetryLine = SearchLine & { bestMoveSan: string; pvSan: string[]; rootFen: string };

/** The engine's last move came from the opening book; `name` is the opening it reached, if known. */
export interface BookPlay {
  name: string | null;
}

/** Why the engine is not playing: a short headline, and any raw error text as detail. */
export interface EngineProblem {
  headline: string;
  detail?: string;
}

const EMPTY_GAME: Game = { token: 0, startFen: START_FEN, position: null, history: [] };

export function resultText(position: Position): string | null {
  const loser = COLOUR_NAMES[sideToMove(position.fen)];
  switch (position.status) {
    case 'ongoing':
      return null;
    case 'checkmate':
      return `Checkmate. ${loser === 'White' ? 'Black' : 'White'} wins.`;
    case 'stalemate':
      return 'Stalemate. Draw.';
    case 'draw-repetition':
      return 'Draw by threefold repetition.';
    case 'draw-fifty-moves':
      return 'Draw by the fifty-move rule.';
    case 'draw-insufficient-material':
      return 'Draw by insufficient material.';
    default:
      return position.status satisfies never;
  }
}

/** Why the engine cannot play at all, or null if it can. */
export function engineProblem(state: BackendState): EngineProblem | null {
  if (state.status === 'unavailable') {
    const unsupported = state.error.code === 'unsupported'; // The one failure a retry cannot fix
    const headline = unsupported ? 'The engine cannot run in this browser.' : 'The engine could not be loaded.';
    return { headline, detail: state.error.message };
  }
  if (state.status === 'failed') return { headline: 'The engine stopped.', detail: state.error.message };
  return null;
}

/** One game against the in-browser engine, resumed after the panel has been away. */
export function useChessGame() {
  const [client] = useState(() => new EngineClient());
  const engine = useSyncExternalStore(client.subscribe, client.getState);
  const [game, setGameState] = useState<Game>(EMPTY_GAME);
  const [player, setPlayer] = useState<Colour>(() => savedGame()?.player ?? 'w');
  const [orientation, setOrientation] = useState<Colour>(() => savedGame()?.orientation ?? 'w'); // Colour at the bottom
  const [depth, setDepth] = useState(() => savedGame()?.depth ?? DEFAULT_DEPTH);
  const [line, setLine] = useState<TelemetryLine | null>(null);
  const [lines, setLines] = useState<TelemetryLine[]>([]); // Every depth of the current search
  const [book, setBook] = useState<BookPlay | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState({ text: '', count: 0 });
  const [busy, setBusy] = useState(false);
  const gameRef = useRef(game); // Read by async steps, which outlive their render
  const generation = useRef(0); // Bumped by every new game, so work for an older one is dropped
  const busyToken = useRef<number | null>(null);
  const [engineTurnToken, setEngineTurnToken] = useState<number | null>(null); // Game whose engine turn is running
  const pacing = useRef<{ timer: number; resolve: () => void } | null>(null);

  const setGame = (next: Game) => {
    gameRef.current = next;
    setGameState(next);
  };
  // The count makes a repeated identical text a new announcement
  const announce = (text: string) => setAnnouncement((a) => ({ text, count: a.count + 1 }));
  // The benchmark runs on its own engine; the game waits, so the two do not share the CPU
  const bench = useBenchmark(announce);
  const benching = bench.state.phase === 'running';

  const report = (error: unknown, token: number) => {
    if (token !== generation.current) return;
    if (error instanceof ChessError && error.code === 'cancelled') return;
    if (engineProblem(client.getState())) return; // The status line already says it
    let text = error instanceof Error ? error.message : String(error);
    if (error instanceof ChessError && error.code === 'invalid-fen') text = INVALID_FEN;
    setMessage(text);
    announce(text);
  };

  /** Runs one step of the game; moves are ignored until it settles. */
  const run = async (token: number, step: () => Promise<void>) => {
    busyToken.current = token;
    setBusy(true);
    try {
      await step();
    } catch (error) {
      report(error, token);
    } finally {
      if (busyToken.current === token) {
        busyToken.current = null;
        setBusy(false);
      }
    }
  };

  const endEngineTurn = (token: number) => setEngineTurnToken((t) => (t === token ? null : t));

  /** Waits `ms`, or less if stopPacing cuts it short. */
  const pace = (ms: number) =>
    new Promise<void>((resolve) => {
      if (ms <= 0) return resolve();
      const timer = window.setTimeout(() => {
        if (pacing.current?.timer === timer) pacing.current = null;
        resolve();
      }, ms);
      pacing.current = { timer, resolve };
    });

  const stopPacing = () => {
    const pending = pacing.current;
    pacing.current = null;
    if (!pending) return;
    window.clearTimeout(pending.timer);
    pending.resolve();
  };

  /** On unmount: any move still in flight is dropped, and no timer outlives the panel. */
  const dropAll = () => {
    generation.current++;
    stopPacing();
  };

  const record = (before: Position, uci: string, after: Position) => {
    const current = gameRef.current;
    const san = toSan(before, uci, after);
    setGame({ ...current, position: after, history: [...current.history, { uci, san }] });
    const result = resultText(after);
    announce(`${COLOUR_NAMES[sideToMove(before.fen)]} plays ${san}.${result ? ` ${result}` : ''}`);
  };

  /** A book move for the current game, only from the start position and only if legal. */
  const fromBook = (before: Position) => {
    const { startFen, history } = gameRef.current;
    if (startFen !== START_FEN) return null;
    const hit = bookMove(history.map((m) => m.uci));
    return hit && before.legalMoves.includes(hit.move) ? hit : null;
  };

  const engineMove = async (token: number, me: Colour) => {
    const before = gameRef.current.position;
    if (!before || before.status !== 'ongoing' || sideToMove(before.fen) === me) return;
    const started = performance.now();
    setEngineTurnToken(token);
    try {
      const hit = fromBook(before);
      let result: SearchLine | null = null;
      let move: string;
      if (hit) {
        move = hit.move;
        setLine(null); // No search ran, so no search numbers to show
        setLines([]);
        setBook({ name: hit.name });
      } else {
        setBook(null);
        setLines([]);
        // Shown as the latest line and logged under its depth
        const show = (next: SearchLine, san: string) => {
          const shown = { ...next, bestMoveSan: san, pvSan: pvToSan(before.fen, next.pv), rootFen: before.fen };
          setLine(shown);
          setLines((ls) => appendLine(ls, shown));
        };
        result = await client.search({
          depth,
          timeMs: SEARCH_TIME_MS,
          onProgress: (next) => {
            if (token === generation.current) show(next, toSan(before, next.bestMove));
          },
        });
        if (token !== generation.current) return;
        show(result, toSan(before, result.bestMove));
        move = result.bestMove;
      }
      // Presentation only: the telemetry above keeps the real search time
      await pace(paceDelay(performance.now() - started));
      if (token !== generation.current) return;
      const after = await client.applyMove(move);
      if (token !== generation.current) return;
      record(before, move, after);
      // Played now, so the SAN can carry its check or mate suffix
      if (result) {
        const played = { ...result, bestMoveSan: toSan(before, move, after), pvSan: pvToSan(before.fen, result.pv), rootFen: before.fen };
        setLine(played);
        setLines((ls) => appendLine(ls, played));
      }
    } finally {
      endEngineTurn(token);
    }
  };

  /** `resumed` is the saved game that `load` puts back into the engine. */
  const begin = (load: () => Promise<Position>, me: Colour, orient: boolean, resumed?: SavedGame) => {
    const token = ++generation.current;
    stopPacing(); // The older game's move is dropped once its wait ends
    setMessage(null);
    return run(token, async () => {
      let side = me;
      try {
        const position = await load();
        if (token !== generation.current) return;
        setGame({ token, startFen: resumed?.startFen ?? position.fen, position, history: resumed?.history ?? [] });
        setPlayer(me);
        setLine(null);
        setLines([]);
        setBook(null);
        if (orient) setOrientation(me);
        announce(`${resumed ? 'Game resumed' : 'New game'}. You play ${COLOUR_NAMES[me]}.`);
      } catch (error) {
        report(error, token);
        if (token !== generation.current) return;
        if (!gameRef.current.position) {
          // If the engine itself stopped, the saved game stays for "Restart engine"
          if (!resumed || engineProblem(client.getState())) return;
          saveGame(null); // It cannot be restored, so start afresh
          void newGame(me);
          return;
        }
        // The engine kept the old game, so carry on with it, including its own move
        setGame({ ...gameRef.current, token });
        side = player;
      }
      await engineMove(token, side);
    });
  };

  const newGame = (me: Colour = player) => begin(() => client.newGame(), me, true);

  const resume = (kept: SavedGame) =>
    begin(() => client.setPosition(kept.startFen, kept.history.map((m) => m.uci)), kept.player, false, kept);

  const loadFen = (fen: string, me: Colour) => {
    const text = fen.trim();
    if (!looksLikeFen(text)) {
      setMessage(INVALID_FEN);
      announce(INVALID_FEN);
      return;
    }
    void begin(() => client.setPosition(text), me, true);
  };

  const play = (uci: string) => {
    const { token, position: before } = gameRef.current;
    if (!before || benching || busyToken.current !== null || token !== generation.current) return;
    if (client.getState().status !== 'ready' || sideToMove(before.fen) !== player) return;
    setEngineTurnToken(token); // Reads as the engine's turn from the moment the move is submitted
    void run(token, async () => {
      try {
        setMessage(null);
        setBook(null); // The engine's reply may not come from the book
        const after = await client.applyMove(uci);
        if (token !== generation.current) return;
        record(before, uci, after);
        await engineMove(token, player);
      } finally {
        endEngineTurn(token);
      }
    });
  };

  /** Back to the player's previous turn, also after the game has ended. */
  const takeBack = () => {
    const { token, startFen, history } = gameRef.current;
    if (benching || busyToken.current !== null || token !== generation.current) return;
    const drop = pliesToTakeBack(history.length, sideToMove(startFen), player);
    if (drop === 0 || client.getState().status !== 'ready') return;
    const kept = history.slice(0, -drop);
    void run(token, async () => {
      const position = await client.setPosition(startFen, kept.map((m) => m.uci));
      if (token !== generation.current) return;
      setGame({ ...gameRef.current, position, history: kept });
      setMessage(null);
      setLine(null);
      setLines([]);
      setBook(null);
      announce('Move taken back.');
    });
  };

  /** After a failed or timed-out search on the engine's turn. */
  const retryEngineMove = () => {
    const { token } = gameRef.current;
    if (benching || busyToken.current !== null || token !== generation.current) return;
    setMessage(null);
    void run(token, () => engineMove(token, player));
  };

  /** Loads the engine and resumes or starts a game; a failed load can be retried with this. */
  const start = () => {
    const token = generation.current;
    return client.init().then(
      () => {
        const kept = savedGame();
        return kept ? resume(kept) : newGame(player);
      },
      (error: unknown) => report(error, token),
    );
  };

  /** Restarts the engine with the same game, or a new game if that fails. */
  const restart = () => {
    if (benching || busyToken.current !== null) return;
    const { token, position, startFen, history } = gameRef.current;
    setMessage(null);
    if (!position) return void start();
    void run(token, async () => {
      try {
        await client.init();
        const position = await client.setPosition(startFen, history.map((m) => m.uci));
        if (token !== generation.current) return;
        setGame({ ...gameRef.current, position });
        announce('Engine restarted. The game continues.');
      } catch {
        if (token !== generation.current) return;
        client.dispose();
        await client.init();
        void begin(() => client.newGame(), player, true);
        return;
      }
      await engineMove(token, player);
    });
  };

  // Engine problems first; otherwise the engine's turn with nobody searching, after a search error
  const position = game.position;
  const stalled =
    engine.status === 'ready' && !busy && position?.status === 'ongoing' && sideToMove(position.fen) !== player;
  const problem: EngineProblem | null =
    engineProblem(engine) ?? (stalled ? { headline: 'The engine has not moved.', detail: message ?? undefined } : null);

  // From the engine's search until its move is shown, including the pacing wait
  const engineTurn = engineTurnToken !== null && engineTurnToken === game.token;

  // From the start position only; keeps the last known name once the game leaves the book
  const opening = game.startFen === START_FEN ? openingName(game.history.map((m) => m.uci)) : null;

  const canTakeBack =
    engine.status === 'ready' && !busy && !benching &&
    pliesToTakeBack(game.history.length, sideToMove(game.startFen), player) > 0;

  const flip = () => setOrientation((o) => (o === 'w' ? 'b' : 'w'));

  useEffect(() => {
    const { position, startFen, history } = game;
    // Not before there is a position, or mounting would overwrite the game about to be resumed
    if (position) saveGame({ startFen, history, player, orientation, depth });
  }, [game, player, orientation, depth]);

  useEffect(() => {
    void start();
    return () => {
      dropAll();
      client.dispose();
    };
    // Start once per mount; start only uses the stable client and the initial state
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [client]);

  return {
    engine, game, player, orientation, depth, setDepth, line, lines, book, opening, message, announcement, busy, problem, stalled,
    engineTurn, bench, benching,
    canTakeBack, newGame, loadFen, play, takeBack, retryEngineMove, restart, flip, announce,
  };
}
