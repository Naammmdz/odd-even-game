import { checkWinner, getAvailableMoves } from "./gameLogic";

export interface AIMoveResult {
  move: number;
  positionsEvaluated: number;
  thinkingTime: string;
}

export function easyMove(board: (string | null)[]): number {
    const moves = getAvailableMoves(board);
    if (Math.random() < 0.1 && moves.length > 1) {
        // Make a random move
        const randomIndex = Math.floor(Math.random() * (moves.length - 1));
        return moves[randomIndex];
    }
    return moves[Math.floor(Math.random() * moves.length)];
}

export function hardMove(board: (string | null)[]): AIMoveResult {
    let bestScore = -Infinity;
    let move: number = 0;
    let positionsEvaluated = 0;
    const start = performance.now();

    for (const index of getAvailableMoves(board)) {
        board[index] = 'O';
        const score = minimax(board, false, -Infinity, Infinity);
        board[index] = null;
        positionsEvaluated++;
        if (score > bestScore) {
            bestScore = score;
            move = index;
        }
    }

    const end = performance.now();
    return { move, positionsEvaluated, thinkingTime: (end - start).toFixed(2) + 'ms' };

    function minimax(board: (string | null)[], isMaximizing: boolean, alpha: number, beta: number): number {
        const result = checkWinner(board);
        if (result?.winner === 'O') return 1;
        if (result?.winner === 'X') return -1;
        if (result?.winner === 'Draw') return 0;

        const moves = getAvailableMoves(board);
        if (isMaximizing) {
            let bestScore = -Infinity;
            for (const index of moves) {
                board[index] = 'O';
                const score = minimax(board, false, alpha, beta);
                bestScore = Math.max(bestScore, score);
                board[index] = null;
                alpha = Math.max(alpha, score);
                if (beta <= alpha) {
                    break; // Alpha-beta pruning
                }
            }
            return bestScore;
        } else {
            let bestScore = Infinity;
            for (const index of moves) {
                board[index] = 'X';
                const score = minimax(board, true, alpha, beta);
                bestScore = Math.min(bestScore, score);
                board[index] = null;
                beta = Math.min(beta, score);
                if (beta <= alpha) {
                    break; // Alpha-beta pruning
                }
            }
            return bestScore;
        }
    }
}