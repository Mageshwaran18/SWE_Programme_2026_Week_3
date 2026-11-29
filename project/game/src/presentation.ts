// OWNED (P3 bounded change): presentation of the allowed moves and of why an offered hint is permitted.
//
// Interface
//   describeMoves(board, state)            -> MovesView   one entry per direction (N/E/S/W) + a summary line
//   explainHint(board, state, direction)   -> string      why the offered direction is (or is not) permitted
//
// Contract
//   - Pure: no DOM, clock, randomness or I/O; `board` and `state` are never mutated.
//   - Legality comes ONLY from the rules (allowedActions / evaluate in rules.ts); nothing here recomputes it.
//   - Display data only: these functions never apply a move. The browser's move() handler stays the only
//     code that replaces game state.
//   - The host serves this file to the browser as /dist/presentation.js (see BROWSER_MODULES in server.ts).
import {
  allowedActions,
  DIRECTION_ORDER,
  evaluate,
  type Board,
  type Direction,
  type GameState,
  type Position,
  type Reason,
} from './rules.js';

/** What one direction would do from the current state. */
export interface MoveOption {
  readonly direction: Direction;
  readonly permitted: boolean;
  /** Why the rules reject it (EDGE, WALL, GAME_COMPLETE); null when permitted. */
  readonly reason: Reason | null;
  /** Square the player would reach; null when not permitted. */
  readonly target: Position | null;
  /** Treasure id collected by this move, if any. */
  readonly collects: string | null;
  /** Status after this move (playing / won / lost); null when not permitted. */
  readonly outcome: GameState['status'] | null;
}

export interface MovesView {
  readonly options: readonly MoveOption[];
  /** Permitted directions in north/east/south/west order: the same list the server uses for validation. */
  readonly permitted: readonly Direction[];
  /** One line for the page, e.g. "Allowed moves: east, south. Blocked: north (edge), west (edge)." */
  readonly summary: string;
}

const REASON_TEXT: Record<Reason, string> = {
  EDGE: 'edge',
  WALL: 'wall',
  GAME_COMPLETE: 'game over',
  INVALID_ACTION: 'invalid',
};

const at = (p: Position) => `(${p.x},${p.y})`;
const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function describeMoves(board: Board, state: GameState): MovesView {
  const permitted = allowedActions(board, state).map((a) => a.direction);
  const options = DIRECTION_ORDER.map((direction): MoveOption => {
    const result = evaluate(board, state, { type: 'move', direction });
    if (!result.accepted) {
      return { direction, permitted: false, reason: result.reason, target: null, collects: null, outcome: null };
    }
    const collects = result.state.collected.find((id) => !state.collected.includes(id)) ?? null;
    return {
      direction,
      permitted: true,
      reason: null,
      target: result.state.position,
      collects,
      outcome: result.state.status,
    };
  });

  let summary: string;
  if (state.status !== 'playing') {
    summary = `No allowed moves: the game is ${state.status}. Press Reset to play again.`;
  } else {
    const blocked = options.filter((o) => !o.permitted).map((o) => `${o.direction} (${REASON_TEXT[o.reason!]})`);
    summary = `Allowed moves: ${permitted.length ? permitted.join(', ') : 'none'}.`;
    if (blocked.length) summary += ` Blocked: ${blocked.join(', ')}.`;
  }
  return { options, permitted, summary };
}

/**
 * Explain, from the rules, why an offered direction is permitted in `state`.
 * `direction` is null when the server returned no hint (no permitted action).
 */
export function explainHint(board: Board, state: GameState, direction: Direction | null): string {
  if (direction === null) {
    return state.status === 'playing'
      ? 'No hint was offered.'
      : `No hint: the game is ${state.status}, so no move is permitted.`;
  }
  const option = describeMoves(board, state).options.find((o) => o.direction === direction);
  if (!option || !option.permitted || !option.target) {
    const why = option?.reason ? REASON_TEXT[option.reason] : 'unknown direction';
    return `${capital(String(direction))} is NOT permitted here (${why}); ignore this advice.`;
  }

  const left = state.movesRemaining - 1;
  const parts = [
    `${capital(direction)} is permitted: ${at(option.target)} is on the board and not a wall.`,
    `It costs 1 move (${left} left).`,
  ];
  if (option.collects) {
    const value = board.treasures.find((t) => t.id === option.collects)?.value ?? 0;
    parts.push(`It collects ${option.collects} (+${value}).`);
  }
  const onExit = option.target.x === board.exit.x && option.target.y === board.exit.y;
  if (option.outcome === 'won') parts.push('It reaches the exit with all treasure: you win.');
  else if (onExit) parts.push('It reaches the exit, but treasure is still uncollected, so it does not win yet.');
  else if (option.outcome === 'lost') parts.push('It uses your last move without winning: the game would be lost.');
  return parts.join(' ');
}
