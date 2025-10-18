interface Scores {
  wins: number;
  losses: number;
  draws: number;
}

interface Metrics {
  move: number;
  positionsEvaluated: number;
  thinkingTime: string;
}

interface GameInfoProps {
  status: string;
  scores: Scores;
  onNewGame: () => void;
  difficulty: "easy" | "hard";
  setDifficulty: (difficulty: "easy" | "hard") => void;
  metrics: Metrics | null;
}

export default function GameInfo({ status, scores, onNewGame, difficulty, setDifficulty, metrics }: GameInfoProps) {
  const getStatusColor = () => {
    if (status.includes('Win')) return 'text-cyan-400 drop-shadow-[0_0_10px_rgba(0,255,255,0.8)]';
    if (status.includes('AI Wins')) return 'text-purple-500 drop-shadow-[0_0_10px_rgba(168,85,247,0.8)]';
    if (status.includes('Draw')) return 'text-yellow-400 drop-shadow-[0_0_10px_rgba(250,204,21,0.8)]';
    if (status.includes('Thinking')) return 'text-cyan-400 animate-pulse drop-shadow-[0_0_10px_rgba(0,255,255,0.8)]';
    return 'text-cyan-400 drop-shadow-[0_0_10px_rgba(0,255,255,0.8)]';
  };

  return (
    <div className="space-y-4">
      {/* Status Display */}
      <div className="bg-gradient-to-r from-gray-900 to-black backdrop-blur-sm rounded-xl p-4 text-center border border-cyan-500 border-opacity-30 shadow-[0_0_20px_rgba(0,255,255,0.2)]">
        <h2 className={`text-2xl font-bold font-mono ${getStatusColor()} transition-all duration-300`}>
          {status}
        </h2>
      </div>

      {/* Scores */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-gradient-to-br from-cyan-900 to-cyan-950 border border-cyan-500 border-opacity-40 rounded-xl p-3 text-center shadow-[0_0_15px_rgba(0,255,255,0.3)] transform hover:scale-105 transition-transform relative overflow-hidden">
          <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(0,255,255,0.1)_50%,transparent_75%)] bg-[length:250%_250%] animate-[shimmer_3s_linear_infinite]"></div>
          <div className="text-3xl mb-1">⚡</div>
          <div className="text-cyan-400 font-bold text-lg font-mono relative z-10">{scores.wins}</div>
          <div className="text-cyan-300 text-xs opacity-70 font-mono relative z-10">WINS</div>
        </div>
        <div className="bg-gradient-to-br from-purple-900 to-purple-950 border border-purple-500 border-opacity-40 rounded-xl p-3 text-center shadow-[0_0_15px_rgba(168,85,247,0.3)] transform hover:scale-105 transition-transform relative overflow-hidden">
          <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(168,85,247,0.1)_50%,transparent_75%)] bg-[length:250%_250%] animate-[shimmer_3s_linear_infinite]"></div>
          <div className="text-3xl mb-1">💀</div>
          <div className="text-purple-400 font-bold text-lg font-mono relative z-10">{scores.losses}</div>
          <div className="text-purple-300 text-xs opacity-70 font-mono relative z-10">LOSSES</div>
        </div>
        <div className="bg-gradient-to-br from-yellow-900 to-yellow-950 border border-yellow-500 border-opacity-40 rounded-xl p-3 text-center shadow-[0_0_15px_rgba(250,204,21,0.3)] transform hover:scale-105 transition-transform relative overflow-hidden">
          <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(250,204,21,0.1)_50%,transparent_75%)] bg-[length:250%_250%] animate-[shimmer_3s_linear_infinite]"></div>
          <div className="text-3xl mb-1">⚔️</div>
          <div className="text-yellow-400 font-bold text-lg font-mono relative z-10">{scores.draws}</div>
          <div className="text-yellow-300 text-xs opacity-70 font-mono relative z-10">DRAWS</div>
        </div>
      </div>

      {/* Difficulty Selector */}
      <div className="bg-gradient-to-r from-gray-900 to-black backdrop-blur-sm rounded-xl p-4 border border-cyan-500 border-opacity-30 shadow-[0_0_20px_rgba(0,255,255,0.2)]">
        <label className="block text-cyan-400 font-semibold mb-2 text-sm font-mono tracking-wider">◬ AI DIFFICULTY LEVEL:</label>
        <div className="flex gap-2">
          <button
            onClick={() => setDifficulty("easy")}
            className={`flex-1 py-2 px-4 rounded-lg font-mono font-semibold transition-all duration-300 transform hover:scale-105 relative overflow-hidden ${
              difficulty === "easy"
                ? "bg-gradient-to-r from-cyan-600 to-cyan-700 text-white shadow-[0_0_20px_rgba(0,255,255,0.5)] border-2 border-cyan-400"
                : "bg-gradient-to-r from-gray-800 to-gray-900 text-gray-400 hover:text-cyan-400 border-2 border-gray-700 hover:border-cyan-600"
            }`}
          >
            {difficulty === "easy" && (
              <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.1)_50%,transparent_75%)] bg-[length:250%_250%] animate-[shimmer_3s_linear_infinite]"></div>
            )}
            <span className="relative z-10">▸ EASY</span>
          </button>
          <button
            onClick={() => setDifficulty("hard")}
            className={`flex-1 py-2 px-4 rounded-lg font-mono font-semibold transition-all duration-300 transform hover:scale-105 relative overflow-hidden ${
              difficulty === "hard"
                ? "bg-gradient-to-r from-purple-600 to-purple-700 text-white shadow-[0_0_20px_rgba(168,85,247,0.5)] border-2 border-purple-400"
                : "bg-gradient-to-r from-gray-800 to-gray-900 text-gray-400 hover:text-purple-400 border-2 border-gray-700 hover:border-purple-600"
            }`}
          >
            {difficulty === "hard" && (
              <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.1)_50%,transparent_75%)] bg-[length:250%_250%] animate-[shimmer_3s_linear_infinite]"></div>
            )}
            <span className="relative z-10">▸ HARD</span>
          </button>
        </div>
      </div>

      {/* AI Metrics */}
      {metrics && difficulty === "hard" && (
        <div className="bg-gradient-to-r from-gray-900 to-black backdrop-blur-sm rounded-xl p-4 border border-purple-500 border-opacity-30 shadow-[0_0_20px_rgba(168,85,247,0.2)] animate-[slideIn_0.3s_ease-out]">
          <div className="text-cyan-400 text-sm space-y-2 font-mono">
            <div className="flex justify-between items-center border-b border-gray-800 pb-2">
              <span className="text-gray-400">◬ NODES_ANALYZED:</span>
              <span className="text-cyan-400 font-bold">{metrics.positionsEvaluated.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-400">◬ COMPUTE_TIME:</span>
              <span className="text-purple-400 font-bold">{metrics.thinkingTime}</span>
            </div>
          </div>
        </div>
      )}

      {/* New Game Button */}
      <button
        onClick={onNewGame}
        className="w-full py-3 px-6 bg-gradient-to-r from-cyan-600 via-blue-600 to-purple-600 text-white font-bold font-mono rounded-xl shadow-[0_0_30px_rgba(0,255,255,0.4)] hover:shadow-[0_0_40px_rgba(0,255,255,0.6)] transform hover:scale-105 active:scale-95 transition-all duration-300 border-2 border-cyan-400 border-opacity-50 relative overflow-hidden group"
      >
        <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.2)_50%,transparent_75%)] bg-[length:250%_250%] group-hover:animate-[shimmer_1s_linear_infinite]"></div>
        <span className="relative z-10 flex items-center justify-center gap-2">
          <span>▸</span>
          <span>NEW_GAME</span>
          <span>◂</span>
        </span>
      </button>
    </div>
  );
}