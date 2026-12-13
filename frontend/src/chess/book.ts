/**
 * A small opening book, so the engine does not play the same line every game.
 * Each line starts from the standard start position; moves are UCI, castling as the king's move.
 * Every line was replayed move by move through a legal-move generator when it was written.
 */
export interface BookLine {
  name: string; // "Family: Variation", or just the family
  moves: string; // Space-separated UCI
}

export const BOOK: readonly BookLine[] = [
  { name: 'Ruy Lopez: Closed Variation', moves: 'e2e4 e7e5 g1f3 b8c6 f1b5 a7a6 b5a4 g8f6 e1g1 f8e7 f1e1 b7b5' },
  { name: 'Ruy Lopez: Berlin Defence', moves: 'e2e4 e7e5 g1f3 b8c6 f1b5 g8f6 e1g1 f6e4 d2d4 e4d6 b5c6 d7c6' },
  { name: 'Ruy Lopez: Exchange Variation', moves: 'e2e4 e7e5 g1f3 b8c6 f1b5 a7a6 b5c6 d7c6 e1g1 f7f6' },
  { name: 'Italian Game: Giuoco Piano', moves: 'e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 c2c3 g8f6 d2d3 d7d6' },
  { name: 'Italian Game: Two Knights Defence', moves: 'e2e4 e7e5 g1f3 b8c6 f1c4 g8f6 d2d3 f8e7 e1g1 e8g8' },
  { name: 'Scotch Game', moves: 'e2e4 e7e5 g1f3 b8c6 d2d4 e5d4 f3d4 g8f6 d4c6 b7c6 e4e5 d8e7' },
  { name: 'Four Knights Game', moves: 'e2e4 e7e5 g1f3 b8c6 b1c3 g8f6 f1b5 f8b4 e1g1 e8g8' },
  { name: "Petrov's Defence", moves: 'e2e4 e7e5 g1f3 g8f6 f3e5 d7d6 e5f3 f6e4 d2d4 d6d5' },
  { name: 'Philidor Defence', moves: 'e2e4 e7e5 g1f3 d7d6 d2d4 g8f6 b1c3 b8d7 f1c4 f8e7' },
  { name: "King's Gambit: Accepted", moves: 'e2e4 e7e5 f2f4 e5f4 g1f3 g7g5 h2h4 g5g4' },
  { name: "King's Gambit: Declined", moves: 'e2e4 e7e5 f2f4 f8c5 g1f3 d7d6 c2c3 g8f6 d2d4 c5b6' },
  { name: 'Vienna Game', moves: 'e2e4 e7e5 b1c3 g8f6 f2f4 d7d5 f4e5 f6e4' },
  { name: 'Sicilian Defence: Najdorf Variation', moves: 'e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4 g8f6 b1c3 a7a6 c1e3 e7e5' },
  { name: 'Sicilian Defence: Dragon Variation', moves: 'e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4 g8f6 b1c3 g7g6 c1e3 f8g7' },
  { name: 'Sicilian Defence: Scheveningen Variation', moves: 'e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4 g8f6 b1c3 e7e6 f1e2 f8e7' },
  { name: 'Sicilian Defence: Sveshnikov Variation', moves: 'e2e4 c7c5 g1f3 b8c6 d2d4 c5d4 f3d4 g8f6 b1c3 e7e5 d4b5 d7d6' },
  { name: 'Sicilian Defence: Accelerated Dragon', moves: 'e2e4 c7c5 g1f3 b8c6 d2d4 c5d4 f3d4 g7g6 c2c4 f8g7 c1e3 g8f6' },
  { name: 'Sicilian Defence: Rossolimo Variation', moves: 'e2e4 c7c5 g1f3 b8c6 f1b5 g7g6 e1g1 f8g7 f1e1 g8f6' },
  { name: 'Sicilian Defence: Taimanov Variation', moves: 'e2e4 c7c5 g1f3 e7e6 d2d4 c5d4 f3d4 b8c6 b1c3 d8c7' },
  { name: 'Sicilian Defence: Kan Variation', moves: 'e2e4 c7c5 g1f3 e7e6 d2d4 c5d4 f3d4 a7a6 f1d3 g8f6' },
  { name: 'Sicilian Defence: Alapin Variation', moves: 'e2e4 c7c5 c2c3 g8f6 e4e5 f6d5 d2d4 c5d4 g1f3 b8c6' },
  { name: 'Sicilian Defence: Closed Variation', moves: 'e2e4 c7c5 b1c3 b8c6 g2g3 g7g6 f1g2 f8g7 d2d3 d7d6' },
  { name: 'French Defence: Winawer Variation', moves: 'e2e4 e7e6 d2d4 d7d5 b1c3 f8b4 e4e5 c7c5 a2a3 b4c3 b2c3 g8e7' },
  { name: 'French Defence: Classical Variation', moves: 'e2e4 e7e6 d2d4 d7d5 b1c3 g8f6 c1g5 f8e7 e4e5 f6d7' },
  { name: 'French Defence: Advance Variation', moves: 'e2e4 e7e6 d2d4 d7d5 e4e5 c7c5 c2c3 b8c6 g1f3 d8b6' },
  { name: 'French Defence: Tarrasch Variation', moves: 'e2e4 e7e6 d2d4 d7d5 b1d2 c7c5 e4d5 d8d5 g1f3 c5d4' },
  { name: 'Caro-Kann Defence: Classical Variation', moves: 'e2e4 c7c6 d2d4 d7d5 b1c3 d5e4 c3e4 c8f5 e4g3 f5g6 h2h4 h7h6' },
  { name: 'Caro-Kann Defence: Advance Variation', moves: 'e2e4 c7c6 d2d4 d7d5 e4e5 c8f5 g1f3 e7e6 f1e2 c6c5' },
  { name: 'Caro-Kann Defence: Exchange Variation', moves: 'e2e4 c7c6 d2d4 d7d5 e4d5 c6d5 f1d3 b8c6 c2c3 g8f6 c1f4 c8g4' },
  { name: 'Pirc Defence', moves: 'e2e4 d7d6 d2d4 g8f6 b1c3 g7g6 g1f3 f8g7 f1e2 e8g8' },
  { name: 'Modern Defence', moves: 'e2e4 g7g6 d2d4 f8g7 b1c3 d7d6 c1e3 a7a6' },
  { name: 'Scandinavian Defence', moves: 'e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 g1f3 c7c6' },
  { name: "Alekhine's Defence", moves: 'e2e4 g8f6 e4e5 f6d5 d2d4 d7d6 g1f3 c8g4 f1e2 e7e6' },
  { name: "Queen's Gambit Declined: Orthodox Defence", moves: 'd2d4 d7d5 c2c4 e7e6 b1c3 g8f6 c1g5 f8e7 e2e3 e8g8 g1f3 h7h6' },
  { name: "Queen's Gambit Declined: Exchange Variation", moves: 'd2d4 d7d5 c2c4 e7e6 b1c3 g8f6 c4d5 e6d5 c1g5 c7c6' },
  { name: "Queen's Gambit Declined: Tarrasch Defence", moves: 'd2d4 d7d5 c2c4 e7e6 b1c3 c7c5 c4d5 e6d5 g1f3 b8c6' },
  { name: "Queen's Gambit Accepted", moves: 'd2d4 d7d5 c2c4 d5c4 g1f3 g8f6 e2e3 e7e6 f1c4 c7c5 e1g1 a7a6' },
  { name: 'Slav Defence', moves: 'd2d4 d7d5 c2c4 c7c6 g1f3 g8f6 b1c3 d5c4 a2a4 c8f5' },
  { name: 'Semi-Slav Defence', moves: 'd2d4 d7d5 c2c4 c7c6 g1f3 g8f6 b1c3 e7e6 e2e3 b8d7 f1d3 d5c4' },
  { name: 'London System', moves: 'd2d4 d7d5 c1f4 g8f6 e2e3 c7c5 c2c3 b8c6 b1d2 e7e6 g1f3 f8d6' },
  { name: 'Colle System', moves: 'd2d4 d7d5 g1f3 g8f6 e2e3 e7e6 f1d3 c7c5 c2c3 b8c6 b1d2 f8d6' },
  { name: 'Nimzo-Indian Defence: Rubinstein Variation', moves: 'd2d4 g8f6 c2c4 e7e6 b1c3 f8b4 e2e3 e8g8 f1d3 d7d5 g1f3 c7c5' },
  { name: 'Nimzo-Indian Defence: Classical Variation', moves: 'd2d4 g8f6 c2c4 e7e6 b1c3 f8b4 d1c2 e8g8 a2a3 b4c3 c2c3 b7b6' },
  { name: "Queen's Indian Defence", moves: 'd2d4 g8f6 c2c4 e7e6 g1f3 b7b6 g2g3 c8a6 b2b3 f8b4 c1d2 b4e7' },
  { name: 'Bogo-Indian Defence', moves: 'd2d4 g8f6 c2c4 e7e6 g1f3 f8b4 c1d2 d8e7 g2g3 b8c6' },
  { name: 'Catalan Opening', moves: 'd2d4 g8f6 c2c4 e7e6 g2g3 d7d5 f1g2 f8e7 g1f3 e8g8 e1g1 d5c4' },
  { name: "King's Indian Defence: Classical Variation", moves: 'd2d4 g8f6 c2c4 g7g6 b1c3 f8g7 e2e4 d7d6 g1f3 e8g8 f1e2 e7e5' },
  { name: "King's Indian Defence: Sämisch Variation", moves: 'd2d4 g8f6 c2c4 g7g6 b1c3 f8g7 e2e4 d7d6 f2f3 e8g8 c1e3 e7e5' },
  { name: 'Grünfeld Defence: Exchange Variation', moves: 'd2d4 g8f6 c2c4 g7g6 b1c3 d7d5 c4d5 f6d5 e2e4 d5c3 b2c3 f8g7' },
  { name: 'Benoni Defence: Modern Variation', moves: 'd2d4 g8f6 c2c4 c7c5 d4d5 e7e6 b1c3 e6d5 c4d5 d7d6' },
  { name: 'Benko Gambit', moves: 'd2d4 g8f6 c2c4 c7c5 d4d5 b7b5 c4b5 a7a6 b5a6 c8a6' },
  { name: 'Trompowsky Attack', moves: 'd2d4 g8f6 c1g5 e7e6 e2e4 h7h6 g5f6 d8f6' },
  { name: 'Dutch Defence: Leningrad Variation', moves: 'd2d4 f7f5 g2g3 g8f6 f1g2 g7g6 g1f3 f8g7 e1g1 e8g8 c2c4 d7d6' },
  { name: 'Dutch Defence: Stonewall Variation', moves: 'd2d4 f7f5 g2g3 g8f6 f1g2 e7e6 g1f3 d7d5 e1g1 c7c6 c2c4 f8d6' },
  { name: 'English Opening: Symmetrical Variation', moves: 'c2c4 c7c5 b1c3 b8c6 g2g3 g7g6 f1g2 f8g7 g1f3 g8f6' },
  { name: 'English Opening: Reversed Sicilian', moves: 'c2c4 e7e5 b1c3 g8f6 g1f3 b8c6 g2g3 d7d5 c4d5 f6d5' },
  { name: 'English Opening: Anglo-Indian Defence', moves: 'c2c4 g8f6 b1c3 e7e6 g1f3 d7d5 d2d4 f8e7' },
  { name: 'Réti Opening', moves: 'g1f3 d7d5 c2c4 e7e6 g2g3 g8f6 f1g2 f8e7 e1g1 e8g8 b2b3 c7c5' },
  { name: "King's Indian Attack", moves: 'g1f3 d7d5 g2g3 g8f6 f1g2 c7c6 e1g1 c8g4 d2d3 b8d7' },
  { name: "Bird's Opening", moves: 'f2f4 d7d5 g1f3 g8f6 e2e3 g7g6 f1e2 f8g7 e1g1 e8g8' },
];

const LINES = BOOK.map(({ name, moves }) => ({ name, plies: moves.split(' ') }));
const MAX_PLIES = Math.max(...LINES.map((line) => line.plies.length));

const family = (name: string) => name.split(':')[0];
const startsWith = (plies: string[], history: readonly string[]) => history.every((move, i) => plies[i] === move);

/**
 * The name every book line through `history` agrees on: the full name if only one line
 * remains, else their shared family, else null. Null for an empty or out-of-book history.
 */
function nameAt(history: readonly string[]): string | null {
  const lines = LINES.filter((line) => startsWith(line.plies, history));
  if (history.length === 0 || lines.length === 0) return null;
  if (lines.every((line) => line.name === lines[0].name)) return lines[0].name;
  const shared = family(lines[0].name);
  return lines.every((line) => family(line.name) === shared) ? shared : null;
}

/**
 * The opening of a game from the start position: the name at the longest prefix of
 * `history` that has one, so a game that has left the book keeps its last known name.
 */
export function openingName(history: readonly string[]): string | null {
  for (let n = Math.min(history.length, MAX_PLIES); n > 0; n--) {
    const name = nameAt(history.slice(0, n));
    if (name) return name;
  }
  return null;
}

/**
 * The next move from the book after `history` (from the start position), or null when out of
 * book. One continuing line is picked uniformly, so a move is as likely as the number of lines
 * that continue with it. `name` is the opening after the move, if the book can name it yet.
 */
export function bookMove(
  history: readonly string[],
  random: () => number = Math.random,
): { move: string; name: string | null } | null {
  const lines = LINES.filter((line) => line.plies.length > history.length && startsWith(line.plies, history));
  if (lines.length === 0) return null;
  const r = random();
  const index = Number.isNaN(r) ? 0 : Math.min(lines.length - 1, Math.max(0, Math.floor(r * lines.length)));
  const line = lines[index];
  const move = line.plies[history.length];
  return { move, name: openingName([...history, move]) };
}
