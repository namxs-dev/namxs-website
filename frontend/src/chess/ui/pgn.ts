import { START_FEN } from '../protocol';
import type { Position } from '../protocol';
import { fullmoveNumber, sideToMove } from './fen';
import type { Colour } from './fen';

export type PgnResult = '1-0' | '0-1' | '1/2-1/2' | '*';

export const ENGINE_NAME = 'chess-nn-eval (WebAssembly)';
const MAX_LINE = 80;

export interface PgnGame {
  startFen: string;
  history: { san: string }[];
  result: PgnResult;
  opening: string | null;
  date: Date;
  white: string;
  black: string;
}

/** The PGN result of the game reaching `position`: a mated side to move loses. */
export function pgnResult(position: Position): PgnResult {
  switch (position.status) {
    case 'ongoing':
      return '*';
    case 'checkmate':
      return sideToMove(position.fen) === 'w' ? '0-1' : '1-0';
    case 'stalemate':
    case 'draw-repetition':
    case 'draw-fifty-moves':
    case 'draw-insufficient-material':
      return '1/2-1/2';
    default:
      return position.status satisfies never;
  }
}

/** White and Black tag values when the visitor plays `player`. */
export function playerNames(player: Colour): { white: string; black: string } {
  return player === 'w' ? { white: 'You', black: ENGINE_NAME } : { white: ENGINE_NAME, black: 'You' };
}

const escapeTag = (value: string) => value.replace(/[\\"]/g, (c) => `\\${c}`);
const pad = (n: number) => String(n).padStart(2, '0');
const pgnDate = (d: Date) => `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`;

/** Joins tokens with spaces into lines of at most 80 characters, never splitting a token. */
function wrap(tokens: string[]): string {
  const lines: string[] = [];
  let line = '';
  for (const token of tokens) {
    if (line && line.length + 1 + token.length > MAX_LINE) {
      lines.push(line);
      line = token;
    } else {
      line = line ? `${line} ${token}` : token;
    }
  }
  if (line) lines.push(line);
  return lines.join('\n');
}

/** Export format PGN of one game, numbered from its start FEN. */
export function toPgn({ startFen, history, result, opening, date, white, black }: PgnGame): string {
  const tags: [string, string][] = [
    ['Event', 'Casual game'],
    ['Site', 'namxz'],
    ['Date', pgnDate(date)],
    ['Round', '-'],
    ['White', white],
    ['Black', black],
    ['Result', result],
  ];
  if (opening) tags.push(['Opening', opening]);
  if (startFen !== START_FEN) tags.push(['SetUp', '1'], ['FEN', startFen]);

  const tokens: string[] = [];
  let number = fullmoveNumber(startFen);
  let whiteToMove = sideToMove(startFen) === 'w';
  history.forEach(({ san }, i) => {
    if (whiteToMove) tokens.push(`${number}.`);
    else if (i === 0) tokens.push(`${number}...`);
    tokens.push(san);
    if (!whiteToMove) number++;
    whiteToMove = !whiteToMove;
  });
  tokens.push(result);

  const header = tags.map(([name, value]) => `[${name} "${escapeTag(value)}"]`).join('\n');
  return `${header}\n\n${wrap(tokens)}\n`;
}
