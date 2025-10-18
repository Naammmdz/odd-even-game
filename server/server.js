import { WebSocketServer } from 'ws';

const PORT = 8080;
const wss = new WebSocketServer({ port: PORT });

console.log(`🚀 WebSocket server running on ws://localhost:${PORT}`);

// Game state
let gameState = {
  board: Array(25).fill(0), // 5x5 board
  players: [],
  currentTurn: 'ODD', // 'ODD' or 'EVEN'
  gameOver: false,
  winner: null,
  chaosMode: false, // Bonus: add random delay
};

// Win lines for 5x5 board (rows, columns, diagonals)
const WIN_LINES = [
  // Rows
  [0, 1, 2, 3, 4],
  [5, 6, 7, 8, 9],
  [10, 11, 12, 13, 14],
  [15, 16, 17, 18, 19],
  [20, 21, 22, 23, 24],
  // Columns
  [0, 5, 10, 15, 20],
  [1, 6, 11, 16, 21],
  [2, 7, 12, 17, 22],
  [3, 8, 13, 18, 23],
  [4, 9, 14, 19, 24],
  // Diagonals
  [0, 6, 12, 18, 24],
  [4, 8, 12, 16, 20],
];

/**
 * Check if a player has won
 * @returns {Object|null} { winner: 'ODD' | 'EVEN', line: number[] } or null
 */
function checkWinner(board) {
  for (const line of WIN_LINES) {
    const values = line.map(i => board[i]);
    
    // Check if all values are odd (and > 0)
    const allOdd = values.every(v => v > 0 && v % 2 === 1);
    if (allOdd) {
      return { winner: 'ODD', line };
    }
    
    // Check if all values are even (and > 0)
    const allEven = values.every(v => v > 0 && v % 2 === 0);
    if (allEven) {
      return { winner: 'EVEN', line };
    }
  }
  
  return null;
}

/**
 * Broadcast message to all connected players
 */
function broadcast(message) {
  const data = JSON.stringify(message);
  gameState.players.forEach(player => {
    if (player.ws.readyState === 1) { // OPEN
      player.ws.send(data);
    }
  });
}

/**
 * Send initial game state to a player
 */
function sendGameState(ws) {
  ws.send(JSON.stringify({
    type: 'INIT',
    board: gameState.board,
    playerRole: gameState.players.find(p => p.ws === ws)?.role || null,
    currentTurn: gameState.currentTurn,
    gameOver: gameState.gameOver,
    winner: gameState.winner,
    playerCount: gameState.players.length,
  }));
}

/**
 * Reset game state
 */
function resetGame() {
  gameState.board = Array(25).fill(0);
  gameState.currentTurn = 'ODD';
  gameState.gameOver = false;
  gameState.winner = null;
  
  broadcast({
    type: 'GAME_RESET',
    board: gameState.board,
    currentTurn: gameState.currentTurn,
  });
}

/**
 * Handle INCREMENT action
 */
async function handleIncrement(square, playerRole) {
  if (gameState.gameOver) {
    return;
  }
  
  // Validate square index
  if (square < 0 || square >= 25) {
    console.log('❌ Invalid square index:', square);
    return;
  }
  
  // Check if it's the player's turn
  if (playerRole !== gameState.currentTurn) {
    console.log(`❌ Not ${playerRole}'s turn`);
    return;
  }
  
  // Chaos mode: random delay (0-500ms)
  if (gameState.chaosMode) {
    const delay = Math.random() * 500;
    await new Promise(resolve => setTimeout(resolve, delay));
  }
  
  // Server Authority: increment the value
  gameState.board[square] += 1;
  const newValue = gameState.board[square];
  
  console.log(`✅ Square ${square} incremented to ${newValue} by ${playerRole}`);
  
  // Broadcast update to all players
  broadcast({
    type: 'UPDATE',
    square,
    value: newValue,
  });
  
  // Check for winner
  const result = checkWinner(gameState.board);
  if (result) {
    gameState.gameOver = true;
    gameState.winner = result.winner;
    
    console.log(`🏆 ${result.winner} wins!`);
    
    broadcast({
      type: 'GAME_OVER',
      winner: result.winner,
      winningLine: result.line,
    });
    return;
  }
  
  // Switch turn
  gameState.currentTurn = gameState.currentTurn === 'ODD' ? 'EVEN' : 'ODD';
  
  broadcast({
    type: 'TURN_CHANGE',
    currentTurn: gameState.currentTurn,
  });
}

// WebSocket connection handler
wss.on('connection', (ws) => {
  console.log('👤 New player connected');
  
  // Check if game is full (max 2 players)
  if (gameState.players.length >= 2) {
    ws.send(JSON.stringify({
      type: 'ERROR',
      message: 'Game is full. Maximum 2 players allowed.',
    }));
    ws.close();
    return;
  }
  
  // Assign role to player
  const role = gameState.players.length === 0 ? 'ODD' : 'EVEN';
  gameState.players.push({ ws, role });
  
  console.log(`✅ Player assigned role: ${role}`);
  
  // Send initial game state
  sendGameState(ws);
  
  // Notify all players about player count
  broadcast({
    type: 'PLAYER_COUNT',
    count: gameState.players.length,
  });
  
  // Handle messages
  ws.on('message', async (message) => {
    try {
      const data = JSON.parse(message.toString());
      console.log('📩 Received:', data);
      
      const player = gameState.players.find(p => p.ws === ws);
      
      switch (data.type) {
        case 'INCREMENT':
          await handleIncrement(data.square, player?.role);
          break;
          
        case 'RESET':
          resetGame();
          break;
          
        case 'TOGGLE_CHAOS':
          gameState.chaosMode = !gameState.chaosMode;
          broadcast({
            type: 'CHAOS_MODE',
            enabled: gameState.chaosMode,
          });
          console.log(`🎲 Chaos mode: ${gameState.chaosMode ? 'ON' : 'OFF'}`);
          break;
          
        default:
          console.log('❓ Unknown message type:', data.type);
      }
    } catch (error) {
      console.error('❌ Error processing message:', error);
    }
  });
  
  // Handle disconnect
  ws.on('close', () => {
    console.log('👋 Player disconnected');
    
    // Remove player from game
    const index = gameState.players.findIndex(p => p.ws === ws);
    if (index !== -1) {
      const disconnectedRole = gameState.players[index].role;
      gameState.players.splice(index, 1);
      
      console.log(`❌ ${disconnectedRole} player left the game`);
      
      // If game was in progress, end it
      if (!gameState.gameOver && gameState.players.length < 2) {
        gameState.gameOver = true;
        gameState.winner = null;
        
        broadcast({
          type: 'GAME_OVER',
          winner: null,
          reason: 'Player disconnected',
        });
      }
      
      // Notify remaining players
      broadcast({
        type: 'PLAYER_COUNT',
        count: gameState.players.length,
      });
    }
  });
  
  ws.on('error', (error) => {
    console.error('❌ WebSocket error:', error);
  });
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n👋 Shutting down server...');
  wss.close(() => {
    console.log('✅ Server closed');
    process.exit(0);
  });
});
