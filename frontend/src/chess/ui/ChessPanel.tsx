import { useEffect, useRef } from 'react';
import Benchmark from './Benchmark';
import Board from './Board';
import Controls from './Controls';
import { MoveList, Telemetry } from './Telemetry';
import { sideToMove } from './fen';
import { pgnResult, playerNames, toPgn } from './pgn';
import { resultText, SEARCH_TIME_MS, useChessGame } from './useChessGame';
import './chessLayout.css';

const INTRO =
  'chess-nn-eval, compiled from C++ to WebAssembly and running in a worker in your browser: iterative-deepening ' +
  'alpha-beta search with a transposition table and a classical material and piece-square evaluation. ' +
  'The neural evaluator is not used here while it is retrained.';

interface ChessPanelProps {
  benchRequested?: boolean; // Open the benchmark and focus it
  onBenchShown?: () => void;
}

/** The Chess tab: a game against the WebAssembly engine. Loaded only when the tab opens. */
export default function ChessPanel({ benchRequested = false, onBenchShown }: ChessPanelProps) {
  const chess = useChessGame();
  const { engine, game, player, busy, problem, stalled, engineTurn, bench, benching } = chess;
  // Measured alone: not while the game's engine is loading or about to search
  let benchBlocked: string | null = null;
  if (engine.status === 'idle' || engine.status === 'loading') benchBlocked = 'Waiting for the engine to load.';
  else if (engineTurn || busy || engine.status === 'thinking') benchBlocked = "Waiting for the game's engine to move.";

  // Sent by the Projects tab's link: show the benchmark and focus it, without starting it
  const benchHeading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (!benchRequested) return;
    const heading = benchHeading.current;
    const options = heading?.closest('details');
    if (options) options.open = true;
    heading?.focus();
    onBenchShown?.();
  }, [benchRequested, onBenchShown]);

  // Retry and Restart go once they have worked: the status line, just before them, takes the focus
  const statusLine = useRef<HTMLParagraphElement>(null);
  const recover = (action: () => void) => {
    statusLine.current?.focus();
    action();
  };

  const position = game.position;
  const result = position ? resultText(position) : null;
  const ready = engine.status === 'ready';
  const yourTurn = ready && !busy && position?.status === 'ongoing' && sideToMove(position.fen) === player;
  const lastMove = game.history.at(-1)?.uci ?? null;
  const controlsDisabled = !(ready || engine.status === 'thinking') || benching;

  const thinkingStatus = `Engine is thinking (up to ${SEARCH_TIME_MS / 1000} s)…`;
  let status: string;
  switch (engine.status) {
    case 'idle':
    case 'loading':
      status = 'Loading engine…';
      break;
    case 'unavailable':
    case 'failed':
      status = problem?.headline ?? '';
      break;
    case 'thinking':
      status = thinkingStatus;
      break;
    case 'ready':
      // Still the engine's turn while its move waits to be shown
      status = engineTurn ? thinkingStatus : result ?? (yourTurn ? (benching ? 'Benchmark running…' : 'Your move.') : (problem?.headline ?? 'Waiting…'));
      break;
    default:
      status = engine satisfies never;
  }

  // The move, and the line it starts, stay hidden until it is played; the rest is live telemetry
  const line = engineTurn && chess.line ? { ...chess.line, bestMoveSan: '…', pvSan: [] } : chess.line;
  const lines = engineTurn ? chess.lines.map((l) => ({ ...l, bestMoveSan: '…', pvSan: [] })) : chess.lines;
  // Likewise the opening a book move reaches
  const book = engineTurn && chess.book ? { name: null } : chess.book;

  // Built on demand: the Date tag is the day of copying
  const pgn = () =>
    position
      ? toPgn({ startFen: game.startFen, history: game.history, result: pgnResult(position), opening: chess.opening, date: new Date(), ...playerNames(player) })
      : '';

  const compact = engine.status === 'failed' || engine.status === 'unavailable' || stalled || Boolean(problem?.detail);
  const canRetryLoad = engine.status === 'unavailable' && engine.error.code !== 'unsupported';
  const canRestart = engine.status === 'failed' || canRetryLoad;

  return (
    <div className="chess-layout sm:col-span-12" data-compact={compact || undefined}>
      <div className="chess-board">
        <Board position={position} orientation={chess.orientation} lastMove={lastMove} interactive={yourTurn && !benching} onMove={chess.play} />
      </div>
      <div className="chess-status grid content-start gap-2">
        <div className="grid gap-1 text-[#1f3c5c]">
          <p ref={statusLine} tabIndex={-1} className="m-0 text-lg font-bold leading-tight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f3c5c]">{status}</p>
          {problem?.detail && <p className="m-0 break-words text-xs leading-snug text-[#4b5563]">{problem.detail}</p>}
          {(canRestart || stalled) && (
            <div className="mt-1 flex flex-wrap gap-2">
              {canRestart && (
                <button type="button" onClick={() => recover(chess.restart)} disabled={benching} className="min-h-11 rounded-full border border-[#1f3c5c] px-4 py-1.5 text-sm text-[#1f3c5c] hover:bg-[#1f3c5c]/5 disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f3c5c] sm:min-h-0">{canRetryLoad ? 'Retry' : 'Restart engine'}</button>
              )}
              {stalled && (
                <button type="button" onClick={() => recover(chess.retryEngineMove)} disabled={benching} className="min-h-11 rounded-full border border-[#1f3c5c] px-4 py-1.5 text-sm text-[#1f3c5c] hover:bg-[#1f3c5c]/5 disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f3c5c] sm:min-h-0">Retry engine move</button>
              )}
            </div>
          )}
        </div>
        {!problem && chess.message && <p className="m-0 text-sm text-[#9a3b28]">{chess.message}</p>}
        <p className="m-0 text-xs leading-snug text-[#4b5563]">You are playing chess-nn-eval, my C++ engine, compiled to WebAssembly.</p>
        {/* The only live region. A new key per announcement, so a repeat is read again */}
        <p aria-live="polite" className="sr-only">
          <span key={problem ? `problem-${problem.headline}` : chess.announcement.count}>{problem?.headline ?? chess.announcement.text}</span>
        </p>
      </div>
      {/* Beside the board from lg, where it stretches to the board's height and the move list
          takes whatever is left; below it on narrower screens, controls first */}
      <div className="chess-side flex flex-col gap-3">
        <Controls
          disabled={controlsDisabled}
          initialColour={player}
          depth={chess.depth}
          onDepth={chess.setDepth}
          onNewGame={chess.newGame}
          onFlip={chess.flip}
          canTakeBack={chess.canTakeBack}
          onTakeBack={chess.takeBack}
          onLoadFen={chess.loadFen}
        >
          <Benchmark state={bench.state} blocked={benchBlocked} onRun={bench.run} onCancel={bench.cancel} headingRef={benchHeading} />
        </Controls>
        <Telemetry line={line} lines={lines} book={book} thinking={engineTurn} note="C++ → WASM · classical eval" />
        <MoveList startFen={game.startFen} history={game.history} opening={chess.opening}
          fen={position?.fen ?? null} pgn={pgn} onCopied={chess.announce} />
        {/* Last below lg. From lg there is no room for it: only screen readers get it */}
        <p className="m-0 text-sm leading-relaxed text-[#1f3c5c] lg:sr-only">{INTRO}</p>
      </div>
    </div>
  );
}
