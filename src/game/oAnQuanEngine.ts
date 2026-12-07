export type PlayerSide = 'p1' | 'p2';
export type SowDirection = 1 | -1; // +1 = clockwise (0->1->...->11->0), -1 = counter-clockwise

export interface CellState {
  dan: number;
  quan: number;
}

export interface PlayerScoreState {
  capturedDan: number;
  capturedQuan: number;
  debt: number; // Số quân dân đã vay của đối thủ
}

export interface BoardSnapshot {
  cells: CellState[]; // Length 12: 0=Left Quan, 1..5=P2 Top, 6=Right Quan, 7..11=P1 Bottom
  scores: Record<PlayerSide, PlayerScoreState>;
}

export type MoveStepType =
  | 'PICKUP'
  | 'DROP'
  | 'CAPTURE'
  | 'STOP_AT_QUAN'
  | 'STOP_EMPTY'
  | 'REFILL';

export interface MoveStep {
  type: MoveStepType;
  cellIndex: number;
  handDan: number;
  handQuan: number;
  capturedDan?: number;
  capturedQuan?: number;
  capturedPoints?: number;
  borrowedCount?: number;
  snapshot: BoardSnapshot;
  message: string;
}

export interface MoveSimulationResult {
  steps: MoveStep[];
  finalSnapshot: BoardSnapshot;
  nextTurn: PlayerSide;
  gameOver: boolean;
  totalCapturedPoints: number;
}

export const QUAN_VALUE = 5;
export const DAN_VALUE = 1;

export function isQuanCell(index: number): boolean {
  return index === 0 || index === 6;
}

export function getPlayerCells(side: PlayerSide): number[] {
  return side === 'p1' ? [11, 10, 9, 8, 7] : [1, 2, 3, 4, 5];
}

export function getVisualDirections(side: PlayerSide): { leftDir: SowDirection; rightDir: SowDirection } {
  // Bottom row (p1: 11..7 left-to-right): visual Left goes towards 0 (+1), visual Right goes towards 6 (-1)
  // Top row (p2: 1..5 left-to-right): visual Left goes towards 0 (-1), visual Right goes towards 6 (+1)
  return side === 'p1' ? { leftDir: 1, rightDir: -1 } : { leftDir: -1, rightDir: 1 };
}

export function cellPieceCount(cell: CellState): number {
  return cell.dan + cell.quan;
}

export function cellPointValue(cell: CellState): number {
  return cell.dan * DAN_VALUE + cell.quan * QUAN_VALUE;
}

export function createInitialSnapshot(): BoardSnapshot {
  const cells: CellState[] = Array.from({ length: 12 }, (_, idx) =>
    isQuanCell(idx) ? { dan: 0, quan: 1 } : { dan: 5, quan: 0 },
  );
  return {
    cells,
    scores: {
      p1: { capturedDan: 0, capturedQuan: 0, debt: 0 },
      p2: { capturedDan: 0, capturedQuan: 0, debt: 0 },
    },
  };
}

export function cloneSnapshot(snap: BoardSnapshot): BoardSnapshot {
  return {
    cells: snap.cells.map((c) => ({ ...c })),
    scores: {
      p1: { ...snap.scores.p1 },
      p2: { ...snap.scores.p2 },
    },
  };
}

export function areBothQuanEmpty(cells: CellState[]): boolean {
  return cellPieceCount(cells[0]) === 0 && cellPieceCount(cells[6]) === 0;
}

export function isSideEmpty(cells: CellState[], side: PlayerSide): boolean {
  return getPlayerCells(side).every((idx) => cellPieceCount(cells[idx]) === 0);
}

export function getLegalMoves(snapshot: BoardSnapshot, side: PlayerSide): Array<{ cellIndex: number; dir: SowDirection }> {
  const moves: Array<{ cellIndex: number; dir: SowDirection }> = [];
  for (const idx of getPlayerCells(side)) {
    if (cellPieceCount(snapshot.cells[idx]) > 0) {
      moves.push({ cellIndex: idx, dir: 1 });
      moves.push({ cellIndex: idx, dir: -1 });
    }
  }
  return moves;
}

export function computeFinalScores(snapshot: BoardSnapshot): {
  p1: { dan: number; quan: number; remainingDan: number; debt: number; credit: number; total: number };
  p2: { dan: number; quan: number; remainingDan: number; debt: number; credit: number; total: number };
  winner: PlayerSide | 'draw';
} {
  const p1Remaining = getPlayerCells('p1').reduce((sum, idx) => sum + snapshot.cells[idx].dan, 0);
  const p2Remaining = getPlayerCells('p2').reduce((sum, idx) => sum + snapshot.cells[idx].dan, 0);

  const p1Dan = snapshot.scores.p1.capturedDan + p1Remaining;
  const p2Dan = snapshot.scores.p2.capturedDan + p2Remaining;
  const p1Quan = snapshot.scores.p1.capturedQuan;
  const p2Quan = snapshot.scores.p2.capturedQuan;

  const p1Debt = snapshot.scores.p1.debt;
  const p2Debt = snapshot.scores.p2.debt;

  // Paying back borrowed pieces restores exact conservation of 60 total points
  const p1Total = p1Dan * DAN_VALUE + p1Quan * QUAN_VALUE - p1Debt + p2Debt;
  const p2Total = p2Dan * DAN_VALUE + p2Quan * QUAN_VALUE - p2Debt + p1Debt;

  let winner: PlayerSide | 'draw' = 'draw';
  if (p1Total > p2Total) winner = 'p1';
  else if (p2Total > p1Total) winner = 'p2';

  return {
    p1: { dan: p1Dan, quan: p1Quan, remainingDan: p1Remaining, debt: p1Debt, credit: p2Debt, total: p1Total },
    p2: { dan: p2Dan, quan: p2Quan, remainingDan: p2Remaining, debt: p2Debt, credit: p1Debt, total: p2Total },
    winner,
  };
}

export function simulateMove(
  initial: BoardSnapshot,
  side: PlayerSide,
  startCell: number,
  dir: SowDirection,
): MoveSimulationResult {
  const state = cloneSnapshot(initial);
  const steps: MoveStep[] = [];
  let totalCapturedPoints = 0;

  let cur = startCell;
  let handDan = state.cells[cur].dan;
  let handQuan = state.cells[cur].quan;
  state.cells[cur] = { dan: 0, quan: 0 };

  steps.push({
    type: 'PICKUP',
    cellIndex: cur,
    handDan,
    handQuan,
    snapshot: cloneSnapshot(state),
    message: `Bốc ${handDan} quân tại ô`,
  });

  let guard = 0;
  while (guard < 120) {
    guard += 1;

    // Sow pieces one by one
    while (handDan + handQuan > 0) {
      cur = (cur + dir + 12) % 12;
      if (handDan > 0) {
        handDan -= 1;
        state.cells[cur].dan += 1;
      } else if (handQuan > 0) {
        handQuan -= 1;
        state.cells[cur].quan += 1;
      }

      steps.push({
        type: 'DROP',
        cellIndex: cur,
        handDan,
        handQuan,
        snapshot: cloneSnapshot(state),
        message: 'Đang rải quân...',
      });
    }

    // Check next cell after the last dropped piece
    const nextIdx = (cur + dir + 12) % 12;

    if (isQuanCell(nextIdx)) {
      steps.push({
        type: 'STOP_AT_QUAN',
        cellIndex: nextIdx,
        handDan: 0,
        handQuan: 0,
        snapshot: cloneSnapshot(state),
        message: 'Gặp ô Quan, dừng lượt!',
      });
      break;
    }

    if (cellPieceCount(state.cells[nextIdx]) > 0) {
      // Pick up all pieces in nextIdx and keep sowing
      handDan = state.cells[nextIdx].dan;
      handQuan = state.cells[nextIdx].quan;
      state.cells[nextIdx] = { dan: 0, quan: 0 };
      cur = nextIdx;

      steps.push({
        type: 'PICKUP',
        cellIndex: cur,
        handDan,
        handQuan,
        snapshot: cloneSnapshot(state),
        message: `Bốc tiếp ${handDan} quân và rải tiếp`,
      });
      continue;
    }

    // nextIdx is an empty Dân cell -> check capture & chain capture
    let emptyIdx = nextIdx;
    let capturedAny = false;

    while (!isQuanCell(emptyIdx) && cellPieceCount(state.cells[emptyIdx]) === 0) {
      const targetIdx = (emptyIdx + dir + 12) % 12;
      const targetCell = state.cells[targetIdx];
      if (cellPieceCount(targetCell) > 0) {
        const capDan = targetCell.dan;
        const capQuan = targetCell.quan;
        const capPts = capDan * DAN_VALUE + capQuan * QUAN_VALUE;

        state.scores[side].capturedDan += capDan;
        state.scores[side].capturedQuan += capQuan;
        state.cells[targetIdx] = { dan: 0, quan: 0 };
        totalCapturedPoints += capPts;
        capturedAny = true;

        steps.push({
          type: 'CAPTURE',
          cellIndex: targetIdx,
          handDan: 0,
          handQuan: 0,
          capturedDan: capDan,
          capturedQuan: capQuan,
          capturedPoints: capPts,
          snapshot: cloneSnapshot(state),
          message: capQuan > 0 ? `Ăn Quan! +${capPts} điểm` : `Ăn ${capPts} điểm!`,
        });

        emptyIdx = (targetIdx + dir + 12) % 12;
      } else {
        break;
      }
    }

    if (!capturedAny) {
      steps.push({
        type: 'STOP_EMPTY',
        cellIndex: (emptyIdx + dir + 12) % 12,
        handDan: 0,
        handQuan: 0,
        snapshot: cloneSnapshot(state),
        message: 'Hai ô trống liên tiếp, hết lượt!',
      });
    }
    break;
  }

  // Check if game ended because both Quan cells are empty
  if (areBothQuanEmpty(state.cells)) {
    return {
      steps,
      finalSnapshot: state,
      nextTurn: side === 'p1' ? 'p2' : 'p1',
      gameOver: true,
      totalCapturedPoints,
    };
  }

  // Switch turn and check if next player needs to refill ("Vay dân")
  const nextTurn: PlayerSide = side === 'p1' ? 'p2' : 'p1';
  if (isSideEmpty(state.cells, nextTurn)) {
    const otherSide: PlayerSide = nextTurn === 'p1' ? 'p2' : 'p1';
    const availableDan = state.scores[nextTurn].capturedDan + state.scores[otherSide].capturedDan;

    if (availableDan < 5) {
      // Not enough pieces to continue play -> Game Over
      return {
        steps,
        finalSnapshot: state,
        nextTurn,
        gameOver: true,
        totalCapturedPoints,
      };
    }

    const fromOwn = Math.min(5, state.scores[nextTurn].capturedDan);
    const borrowed = 5 - fromOwn;
    state.scores[nextTurn].capturedDan -= fromOwn;
    state.scores[otherSide].capturedDan -= borrowed;
    state.scores[nextTurn].debt += borrowed;

    for (const idx of getPlayerCells(nextTurn)) {
      state.cells[idx].dan += 1;
    }

    steps.push({
      type: 'REFILL',
      cellIndex: getPlayerCells(nextTurn)[2],
      handDan: 0,
      handQuan: 0,
      borrowedCount: borrowed,
      snapshot: cloneSnapshot(state),
      message:
        borrowed > 0
          ? `Hết quân trên bàn, vay ${borrowed} quân đối thủ để rải lại 5 ô!`
          : 'Hết quân trên bàn, tự rải 5 quân để tiếp tục!',
    });
  }

  return {
    steps,
    finalSnapshot: state,
    nextTurn,
    gameOver: false,
    totalCapturedPoints,
  };
}

// Evaluate board position from Bot ('p2') perspective
function evaluateSnapshotForBot(snap: BoardSnapshot): number {
  const p2Net =
    snap.scores.p2.capturedDan +
    snap.scores.p2.capturedQuan * QUAN_VALUE -
    snap.scores.p2.debt +
    snap.scores.p1.debt;
  const p1Net =
    snap.scores.p1.capturedDan +
    snap.scores.p1.capturedQuan * QUAN_VALUE -
    snap.scores.p1.debt +
    snap.scores.p2.debt;

  const p2SidePieces = getPlayerCells('p2').reduce((s, idx) => s + snap.cells[idx].dan, 0);
  const p1SidePieces = getPlayerCells('p1').reduce((s, idx) => s + snap.cells[idx].dan, 0);

  // Penalize leaving empty cells adjacent to non-empty Quan that player can easily capture
  let dangerBonus = 0;
  if (cellPieceCount(snap.cells[0]) > 0 && cellPieceCount(snap.cells[1]) === 0) dangerBonus -= 2.5;
  if (cellPieceCount(snap.cells[6]) > 0 && cellPieceCount(snap.cells[5]) === 0) dangerBonus -= 2.5;

  return (p2Net - p1Net) * 12 + (p2SidePieces - p1SidePieces) * 0.8 + dangerBonus;
}

function minimaxBot(
  snap: BoardSnapshot,
  turn: PlayerSide,
  depth: number,
  alpha: number,
  beta: number,
): number {
  if (areBothQuanEmpty(snap.cells)) {
    const finals = computeFinalScores(snap);
    return (finals.p2.total - finals.p1.total) * 100;
  }
  if (depth === 0) {
    return evaluateSnapshotForBot(snap);
  }

  const moves = getLegalMoves(snap, turn);
  if (moves.length === 0) {
    return evaluateSnapshotForBot(snap);
  }

  if (turn === 'p2') {
    let maxEval = -Infinity;
    for (const m of moves) {
      const sim = simulateMove(snap, 'p2', m.cellIndex, m.dir);
      const val = sim.gameOver
        ? (computeFinalScores(sim.finalSnapshot).p2.total -
            computeFinalScores(sim.finalSnapshot).p1.total) *
          100
        : minimaxBot(sim.finalSnapshot, sim.nextTurn, depth - 1, alpha, beta);
      if (val > maxEval) maxEval = val;
      if (val > alpha) alpha = val;
      if (beta <= alpha) break;
    }
    return maxEval;
  } else {
    let minEval = Infinity;
    for (const m of moves) {
      const sim = simulateMove(snap, 'p1', m.cellIndex, m.dir);
      const val = sim.gameOver
        ? (computeFinalScores(sim.finalSnapshot).p2.total -
            computeFinalScores(sim.finalSnapshot).p1.total) *
          100
        : minimaxBot(sim.finalSnapshot, sim.nextTurn, depth - 1, alpha, beta);
      if (val < minEval) minEval = val;
      if (val < beta) beta = val;
      if (beta <= alpha) break;
    }
    return minEval;
  }
}

export function chooseBestBotMove(snapshot: BoardSnapshot): { cellIndex: number; dir: SowDirection } | null {
  const legal = getLegalMoves(snapshot, 'p2');
  if (legal.length === 0) return null;

  let bestMove = legal[0];
  let bestScore = -Infinity;

  for (const move of legal) {
    const sim = simulateMove(snapshot, 'p2', move.cellIndex, move.dir);
    let score: number;

    if (sim.gameOver) {
      const finals = computeFinalScores(sim.finalSnapshot);
      score = (finals.p2.total - finals.p1.total) * 100;
    } else {
      // 3-ply minimax lookahead (Bot -> Player -> Bot)
      score =
        minimaxBot(sim.finalSnapshot, sim.nextTurn, 2, -Infinity, Infinity) +
        sim.totalCapturedPoints * 0.45;
    }

    score += Math.random() * 0.25;
    if (score > bestScore) {
      bestScore = score;
      bestMove = move;
    }
  }

  return bestMove;
}
