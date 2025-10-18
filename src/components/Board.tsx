import Square from "./Square";

interface BoardProps {
  squares: number[];
  onClick: (index: number) => void;
  winningLine: number[];
  disabled?: boolean;
}

export default function Board({ squares, onClick, winningLine, disabled }: BoardProps) {
  return (
    <div className="grid grid-cols-5 gap-3 p-4 bg-gradient-to-br from-gray-900 to-black rounded-2xl border border-cyan-500 border-opacity-30 shadow-[inset_0_0_20px_rgba(0,255,255,0.1)]">
      {squares.map((value, i) => (
        <Square
          key={i}
          value={value}
          onClick={() => onClick(i)}
          isWinning={winningLine.includes(i)}
          disabled={disabled}
        />
      ))}
    </div>
  );
}
