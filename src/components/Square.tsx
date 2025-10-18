interface SquareProps {
  value: number;
  onClick: () => void;
  isWinning: boolean;
  disabled?: boolean;
}

export default function Square({ value, onClick, isWinning, disabled }: SquareProps) {
  const isOdd = value > 0 && value % 2 === 1;
  const isEven = value > 0 && value % 2 === 0;
  
  const getBackgroundClass = () => {
    if (isWinning) {
      return 'bg-gradient-to-br from-yellow-500 to-orange-500 shadow-[0_0_40px_rgba(234,179,8,0.8),0_0_60px_rgba(249,115,22,0.6)] scale-105 border-yellow-400 border-4 animate-pulse';
    }
    if (isOdd) {
      return 'bg-gradient-to-br from-cyan-600 to-blue-700 border-cyan-400';
    }
    if (isEven) {
      return 'bg-gradient-to-br from-purple-600 to-pink-700 border-purple-400';
    }
    return 'bg-gradient-to-br from-gray-800 to-gray-900 hover:from-gray-700 hover:to-gray-800 border-gray-700';
  };
  
  const getTextClass = () => {
    if (isOdd) {
      return 'text-cyan-200 font-black drop-shadow-[0_0_10px_rgba(0,255,255,0.8)]';
    }
    if (isEven) {
      return 'text-purple-200 font-black drop-shadow-[0_0_10px_rgba(168,85,247,0.8)]';
    }
    return 'text-cyan-500 text-opacity-20';
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        ${getBackgroundClass()}
        ${getTextClass()}
        w-16 h-16 text-3xl font-bold cursor-pointer 
        border-2 rounded-lg 
        transition-all duration-300 ease-out
        transform hover:scale-105 hover:shadow-[0_0_20px_rgba(0,255,255,0.3)]
        active:scale-95
        flex items-center justify-center
        relative overflow-hidden
        disabled:cursor-not-allowed disabled:opacity-50
        font-mono
      `}
    >
      {/* Tech grid overlay */}
      {value === 0 && (
        <div className="absolute inset-0 bg-[linear-gradient(rgba(0,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(0,255,255,0.05)_1px,transparent_1px)] bg-[size:8px_8px]"></div>
      )}
      
      {/* Scan line effect */}
      {value === 0 && (
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-cyan-500 to-transparent opacity-0 hover:opacity-10 animate-[scan_2s_linear_infinite]"></div>
      )}
      
      <span className="relative z-10">{value === 0 ? '' : value}</span>
    </button>
  );
}
