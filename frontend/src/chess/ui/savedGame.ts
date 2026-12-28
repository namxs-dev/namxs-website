import type { Colour } from './fen';

export interface SavedGame {
  startFen: string;
  history: { uci: string; san: string }[];
  player: Colour;
  orientation: Colour;
  depth: number;
}

// In memory only: it outlives the Chess tab, and a page reload starts fresh
let saved: SavedGame | null = null;

export const savedGame = (): SavedGame | null => saved;
export const saveGame = (game: SavedGame | null): void => {
  saved = game;
};
