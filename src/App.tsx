import { useEffect, useState, useRef } from "react";
import Board from "./components/Board";

type ConnectionStatus = 'DISCONNECTED' | 'CONNECTING' | 'CONNECTED' | 'WAITING';
type PlayerRole = 'ODD' | 'EVEN' | null;

export default function App() {
  const [board, setBoard] = useState<number[]>(Array(25).fill(0));
  const [playerRole, setPlayerRole] = useState<PlayerRole>(null);
  const [currentTurn, setCurrentTurn] = useState<'ODD' | 'EVEN'>('ODD');
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('DISCONNECTED');
  const [gameOver, setGameOver] = useState(false);
  const [winner, setWinner] = useState<'ODD' | 'EVEN' | null>(null);
  const [winningLine, setWinningLine] = useState<number[]>([]);
  const [playerCount, setPlayerCount] = useState(0);
  const [chaosMode, setChaosMode] = useState(false);
  const [disconnectReason, setDisconnectReason] = useState<string | null>(null);
  
  const wsRef = useRef<WebSocket | null>(null);

  // Connect to WebSocket server
  useEffect(() => {
    const ws = new WebSocket('ws://localhost:8080');
    wsRef.current = ws;
    
    setConnectionStatus('CONNECTING');
    
    ws.onopen = () => {
      console.log('✅ Connected to server');
      setConnectionStatus('CONNECTED');
    };
    
    ws.onmessage = (event) => {
      const message = JSON.parse(event.data);
      console.log('📩 Received:', message);
      
      switch (message.type) {
        case 'INIT':
          setBoard(message.board);
          setPlayerRole(message.playerRole);
          setCurrentTurn(message.currentTurn);
          setGameOver(message.gameOver);
          setWinner(message.winner);
          setPlayerCount(message.playerCount);
          if (message.playerCount < 2) {
            setConnectionStatus('WAITING');
          }
          break;
          
        case 'UPDATE':
          // Server authority: update board value
          setBoard(prev => {
            const newBoard = [...prev];
            newBoard[message.square] = message.value;
            return newBoard;
          });
          break;
          
        case 'TURN_CHANGE':
          setCurrentTurn(message.currentTurn);
          break;
          
        case 'GAME_OVER':
          setGameOver(true);
          setWinner(message.winner);
          setWinningLine(message.winningLine || []);
          setDisconnectReason(message.reason || null);
          break;
          
        case 'GAME_RESET':
          setBoard(message.board);
          setCurrentTurn(message.currentTurn);
          setGameOver(false);
          setWinner(null);
          setWinningLine([]);
          setDisconnectReason(null);
          break;
          
        case 'PLAYER_COUNT':
          setPlayerCount(message.count);
          if (message.count >= 2) {
            setConnectionStatus('CONNECTED');
          } else {
            setConnectionStatus('WAITING');
          }
          break;
          
        case 'CHAOS_MODE':
          setChaosMode(message.enabled);
          break;
          
        case 'ERROR':
          alert(message.message);
          break;
      }
    };
    
    ws.onclose = () => {
      console.log('❌ Disconnected from server');
      setConnectionStatus('DISCONNECTED');
    };
    
    ws.onerror = (error) => {
      console.error('❌ WebSocket error:', error);
      setConnectionStatus('DISCONNECTED');
    };
    
    return () => {
      ws.close();
    };
  }, []);
  
  const handleSquareClick = (index: number) => {
    if (gameOver || !wsRef.current || connectionStatus !== 'CONNECTED') {
      return;
    }
    
    if (playerRole !== currentTurn) {
      console.log('⏸️ Not your turn');
      return;
    }
    
    // Send INCREMENT to server (don't update UI immediately)
    wsRef.current.send(JSON.stringify({
      type: 'INCREMENT',
      square: index,
    }));
  };
  
  const handleReset = () => {
    if (wsRef.current && connectionStatus === 'CONNECTED') {
      wsRef.current.send(JSON.stringify({ type: 'RESET' }));
    }
  };
  
  const handleToggleChaos = () => {
    if (wsRef.current && connectionStatus === 'CONNECTED') {
      wsRef.current.send(JSON.stringify({ type: 'TOGGLE_CHAOS' }));
    }
  };
  
  const getStatusMessage = () => {
    if (gameOver) {
      if (disconnectReason) {
        return `Game Over: ${disconnectReason}`;
      }
      if (winner === playerRole) {
        return `🎉 You Win! (${winner} Player)`;
      } else if (winner) {
        return `😢 ${winner} Player Wins!`;
      }
      return 'Game Over';
    }
    
    if (connectionStatus === 'DISCONNECTED') {
      return '❌ Disconnected from server';
    }
    
    if (connectionStatus === 'CONNECTING') {
      return '⏳ Connecting...';
    }
    
    if (connectionStatus === 'WAITING') {
      return '⏳ Waiting for opponent...';
    }
    
    if (currentTurn === playerRole) {
      return `✨ Your turn (${playerRole} Player)`;
    }
    
    return `⏸️ ${currentTurn} Player's turn`;
  };
  
  const status = getStatusMessage();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Tech Grid Background */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(0,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(0,255,255,0.03)_1px,transparent_1px)] bg-[size:50px_50px] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_50%,black,transparent)]"></div>
      
      {/* Cyber Glow Effects */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-pulse"></div>
      
      <div className="max-w-6xl w-full relative z-10">
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 mb-2 drop-shadow-[0_0_10px_rgba(0,255,255,0.5)] font-mono tracking-wider">
            ODD◬VS◬EVEN
          </h1>
          <div className="flex items-center justify-center gap-2 text-cyan-400 text-sm font-mono">
            <span className="animate-pulse">▸</span>
            <span>MULTIPLAYER PROTOCOL v2.0</span>
            <span className="animate-pulse">◂</span>
          </div>
        </div>
        
        <div className="bg-black bg-opacity-40 backdrop-blur-xl rounded-2xl shadow-[0_0_50px_rgba(0,255,255,0.2)] p-6 border-2 border-cyan-500 border-opacity-30 relative">
          {/* Corner Accents */}
          <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-cyan-400"></div>
          <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-cyan-400"></div>
          <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-cyan-400"></div>
          <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-cyan-400"></div>
          
          <div className="flex flex-col lg:flex-row gap-6 items-start">
            {/* Left Panel - Info */}
            <div className="lg:w-80 space-y-4">
              {/* Connection Status */}
              <div className="bg-gray-900 bg-opacity-60 border border-cyan-500 border-opacity-30 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-cyan-400 text-xs font-mono uppercase tracking-wider">Connection</span>
                  <div className={`w-2 h-2 rounded-full animate-pulse ${
                    connectionStatus === 'CONNECTED' ? 'bg-green-400 shadow-[0_0_10px_rgba(74,222,128,0.8)]' : 
                    connectionStatus === 'WAITING' ? 'bg-yellow-400 shadow-[0_0_10px_rgba(250,204,21,0.8)]' : 
                    connectionStatus === 'CONNECTING' ? 'bg-blue-400 shadow-[0_0_10px_rgba(96,165,250,0.8)]' : 
                    'bg-red-400 shadow-[0_0_10px_rgba(248,113,113,0.8)]'
                  }`}></div>
                </div>
                <p className="text-white text-sm font-mono">
                  {connectionStatus === 'CONNECTED' && playerCount >= 2 ? '● ONLINE' :
                   connectionStatus === 'WAITING' ? '⧗ WAITING...' :
                   connectionStatus === 'CONNECTING' ? '⟳ CONNECTING...' : '✕ OFFLINE'}
                </p>
              </div>

              {/* Player Role */}
              {playerRole && (
                <div className="bg-gray-900 bg-opacity-60 border border-cyan-500 border-opacity-30 rounded-lg p-4">
                  <span className="text-cyan-400 text-xs font-mono uppercase tracking-wider block mb-2">Your Role</span>
                  <div className={`text-2xl font-bold font-mono ${
                    playerRole === 'ODD' ? 'text-cyan-400 drop-shadow-[0_0_10px_rgba(0,255,255,0.8)]' : 
                    'text-purple-400 drop-shadow-[0_0_10px_rgba(168,85,247,0.8)]'
                  }`}>
                    {playerRole} PLAYER
                  </div>
                </div>
              )}

              {/* Game Status */}
              <div className="bg-gray-900 bg-opacity-60 border border-cyan-500 border-opacity-30 rounded-lg p-4">
                <span className="text-cyan-400 text-xs font-mono uppercase tracking-wider block mb-2">Status</span>
                <p className="text-white text-sm font-mono leading-relaxed">{status}</p>
              </div>

              {/* Controls */}
              <div className="space-y-3">
                <button
                  onClick={handleReset}
                  disabled={connectionStatus !== 'CONNECTED'}
                  className="w-full py-3 px-4 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white font-bold font-mono rounded-lg border border-green-400 border-opacity-50 shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_30px_rgba(16,185,129,0.5)] transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:shadow-none"
                >
                  ⟳ NEW GAME
                </button>
                
                <button
                  onClick={handleToggleChaos}
                  disabled={connectionStatus !== 'CONNECTED'}
                  className={`w-full py-3 px-4 font-bold font-mono rounded-lg border transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed ${
                    chaosMode 
                      ? 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white border-purple-400 border-opacity-50 shadow-[0_0_20px_rgba(168,85,247,0.3)] hover:shadow-[0_0_30px_rgba(168,85,247,0.5)]' 
                      : 'bg-gray-800 hover:bg-gray-700 text-gray-300 border-gray-600 border-opacity-50'
                  }`}
                >
                  🎲 CHAOS {chaosMode ? 'ON' : 'OFF'}
                </button>
              </div>

              {/* Rules */}
              <div className="bg-gray-900 bg-opacity-60 border border-cyan-500 border-opacity-30 rounded-lg p-4">
                <span className="text-cyan-400 text-xs font-mono uppercase tracking-wider block mb-3">Rules</span>
                <ul className="space-y-2 text-gray-300 text-xs font-mono leading-relaxed">
                  <li>▸ Click square → value +1</li>
                  <li>▸ <span className="text-cyan-400 font-bold">ODD</span>: 5 odd in line</li>
                  <li>▸ <span className="text-purple-400 font-bold">EVEN</span>: 5 even in line</li>
                  <li>▸ Server Authority</li>
                </ul>
              </div>
            </div>

            {/* Right Panel - Game Board */}
            <div className="flex-1 flex justify-center">
              <Board
                squares={board}
                onClick={handleSquareClick}
                winningLine={winningLine}
                disabled={gameOver || connectionStatus !== 'CONNECTED' || currentTurn !== playerRole}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
