import { useState } from 'react';
import { playCheckerMove } from '../lib/sound';

const SIZE = 8;
const DIRECTIONS = [
  [-1, -1],
  [-1, 1],
  [1, -1],
  [1, 1],
];

function inBounds(row, col) {
  return row >= 0 && row < SIZE && col >= 0 && col < SIZE;
}

export default function CheckersBoard({ onCapture }) {
  // Stable ids rather than array-index tracking — avoids bugs when a
  // capture removes a piece mid-array and shifts everyone else's index.
  const [pieces, setPieces] = useState([
    { id: 'you', row: 4, col: 4, owner: 'player' },
    { id: 'opp', row: 3, col: 3, owner: 'opponent' },
  ]);
  const [selectedId, setSelectedId] = useState(null);

  const findPieceAt = (row, col) => pieces.find((p) => p.row === row && p.col === col) || null;

  // Legal moves for a piece: a diagonal step onto an empty square, or a
  // diagonal jump over an adjacent enemy piece onto an empty square two
  // steps away (which captures it). This is the actual checkers "jump"
  // mechanic — scoped narrowly, no forced-capture/kings/turns yet.
  const getLegalMoves = (piece) => {
    const moves = [];
    for (const [dr, dc] of DIRECTIONS) {
      const stepRow = piece.row + dr;
      const stepCol = piece.col + dc;
      if (!inBounds(stepRow, stepCol)) continue;

      const occupant = findPieceAt(stepRow, stepCol);
      if (!occupant) {
        moves.push({ row: stepRow, col: stepCol, captureId: null });
      } else if (occupant.owner !== piece.owner) {
        const jumpRow = piece.row + dr * 2;
        const jumpCol = piece.col + dc * 2;
        if (inBounds(jumpRow, jumpCol) && !findPieceAt(jumpRow, jumpCol)) {
          moves.push({ row: jumpRow, col: jumpCol, captureId: occupant.id });
        }
      }
    }
    return moves;
  };

  const selectedPiece = pieces.find((p) => p.id === selectedId) || null;
  const legalMoves = selectedPiece ? getLegalMoves(selectedPiece) : [];

  const handleSquareClick = (row, col) => {
    const move = legalMoves.find((m) => m.row === row && m.col === col);

    if (move && selectedPiece) {
      const next = pieces
        .filter((p) => p.id !== move.captureId) // remove the jumped piece, if any
        .map((p) => (p.id === selectedPiece.id ? { ...p, row, col } : p));

      setPieces(next);
      setSelectedId(null);
      playCheckerMove();

      if (move.captureId && !next.some((p) => p.owner === 'opponent')) {
        // small delay so the capture itself is visible before the
        // celebration screen takes over
        onCapture?.();
      }
      return;
    }

    const clicked = findPieceAt(row, col);
    // only the player's own pieces are selectable for now — this is a
    // single-side mechanics test, not a real two-player turn sequence
    setSelectedId(clicked && clicked.owner === 'player' ? clicked.id : null);
  };

  const squares = [];
  for (let row = 0; row < SIZE; row++) {
    for (let col = 0; col < SIZE; col++) {
      const isDark = (row + col) % 2 === 1;
      const piece = findPieceAt(row, col);
      const isSelected = piece && piece.id === selectedId;
      const isLegalMove = legalMoves.some((m) => m.row === row && m.col === col);

      squares.push(
        <button
          key={`${row}-${col}`}
          className={`checkersboard-square${isDark ? ' checkersboard-square-dark' : ''}${
            isSelected ? ' checkersboard-square-selected' : ''
          }`}
          onClick={() => handleSquareClick(row, col)}
        >
          {piece && (
            <span
              className={`checkersboard-piece${
                piece.owner === 'opponent' ? ' checkersboard-piece-opponent' : ''
              }`}
            />
          )}
          {isLegalMove && <span className="checkersboard-move-dot" />}
        </button>
      );
    }
  }

  return <div className="checkersboard">{squares}</div>;
}