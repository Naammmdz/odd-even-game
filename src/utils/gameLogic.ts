export const WINNING_COMBINATIONS: number[][] = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
];

export interface WinnerResult {
    winner: 'X' | 'O' | 'Draw';
    combo: number[] | null;
}

export function checkWinner(board: (string | null)[]): WinnerResult | null {
    for (let combination of WINNING_COMBINATIONS) {
        const [a, b, c] = combination;
        if (board[a] && board[a] === board[b] && board[a] === board[c]) {
            return { winner: board[a] as 'X' | 'O', combo: combination };
        }
    }

    if (board.every(Boolean)) {
        return { winner: 'Draw', combo: null };
    }

    return null;
}

export function getAvailableMoves(board: (string | null)[]): number[] {
    return board
        .map((cell, index) => (cell ? null : index))
        .filter((index): index is number => index !== null);
}