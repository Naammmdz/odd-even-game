# 🎮 Odd vs Even - Multiplayer Game

A real-time multiplayer game where two players compete to create a line of odd or even numbers on a 5×5 board using WebSocket technology.

---

## 🎯 Game Rules

- **5×5 Board**: 25 squares, each starting at 0
- **Two Players**:
  - **ODD Player** (Blue) - Wins by creating a line of all odd numbers
  - **EVEN Player** (Orange) - Wins by creating a line of all even numbers
- **Gameplay**: Players take turns clicking squares to increment their value (+1)
- **Winning**: First player to get 5 odd or 5 even numbers in a row (horizontal, vertical, or diagonal) wins!
- **Server Authority**: All game state is managed by the server to prevent cheating

---

## 🏗️ Architecture

### Server Authority Pattern
The server is the **single source of truth** for all game state:

```
Client → INCREMENT → Server
Server → Validates & Updates State
Server → Broadcasts UPDATE → All Clients
```

This prevents:
- Race conditions when both players click simultaneously
- Cheating or invalid moves
- Desynchronization between clients

### Operational Transform (Chaos Mode)
When **Chaos Mode** is enabled, the server adds random delays (0-500ms) to simulate network latency and test concurrent operations. The server processes all moves in order, ensuring consistency.

---

## 🚀 How to Run

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### 1️⃣ Install Server Dependencies

```powershell
cd server
npm install
```

### 2️⃣ Start WebSocket Server

```powershell
npm start
```

The server will run on `ws://localhost:8080`

**For development with auto-reload:**
```powershell
npm run dev
```

### 3️⃣ Install Client Dependencies

```powershell
cd ..
npm install
```

### 4️⃣ Start React Client

```powershell
npm start
```

The client will open at `http://localhost:3000`

### 5️⃣ Play the Game

1. Open **two browser windows** at `http://localhost:3000`
2. The first player becomes **ODD Player** (Blue)
3. The second player becomes **EVEN Player** (Orange)
4. Take turns clicking squares to increment values
5. First to get a line of all odd or all even numbers wins! 🏆

---

## 📡 WebSocket Protocol

### Client → Server Messages

#### INCREMENT (Make a Move)
```json
{
  "type": "INCREMENT",
  "square": 12
}
```

#### RESET (Start New Game)
```json
{
  "type": "RESET"
}
```

#### TOGGLE_CHAOS (Enable/Disable Chaos Mode)
```json
{
  "type": "TOGGLE_CHAOS"
}
```

### Server → Client Messages

#### INIT (Initial Game State)
```json
{
  "type": "INIT",
  "board": [0, 0, ..., 0],
  "playerRole": "ODD",
  "currentTurn": "ODD",
  "gameOver": false,
  "winner": null,
  "playerCount": 2
}
```

#### UPDATE (Board Value Changed)
```json
{
  "type": "UPDATE",
  "square": 12,
  "value": 6
}
```

#### TURN_CHANGE (Next Player's Turn)
```json
{
  "type": "TURN_CHANGE",
  "currentTurn": "EVEN"
}
```

#### GAME_OVER (Game Ended)
```json
{
  "type": "GAME_OVER",
  "winner": "ODD",
  "winningLine": [0, 1, 2, 3, 4]
}
```

#### PLAYER_COUNT (Player Joined/Left)
```json
{
  "type": "PLAYER_COUNT",
  "count": 2
}
```

---

## 🎨 Features

### ✅ Core Features
- [x] 5×5 game board with real-time synchronization
- [x] Two-player support (ODD vs EVEN)
- [x] Turn-based gameplay
- [x] Win detection (12 possible lines: 5 rows + 5 columns + 2 diagonals)
- [x] Connection status indicators
- [x] Server authority (no client-side cheating)
- [x] Automatic game over when a player disconnects

### 🌟 Bonus Features
- [x] **Chaos Mode**: Random delays to test concurrent operations
- [x] **Visual feedback**: 
  - Blue gradient for odd numbers
  - Orange gradient for even numbers
  - Yellow pulsing animation for winning line
- [x] **New Game button**: Reset and play again
- [x] **Connection indicators**: Visual status (Connected/Disconnected/Waiting)
- [x] **Player count display**: Shows when waiting for opponent

---

## 🔧 Technical Details

### Win Detection Algorithm
The server checks 12 possible winning lines after each move:

- **5 Rows**: [0-4], [5-9], [10-14], [15-19], [20-24]
- **5 Columns**: [0,5,10,15,20], [1,6,11,16,21], etc.
- **2 Diagonals**: [0,6,12,18,24], [4,8,12,16,20]

A player wins when any line contains 5 values that are all:
- **Odd** (value > 0 AND value % 2 === 1), OR
- **Even** (value > 0 AND value % 2 === 0)

### Server Authority Benefits
1. **Consistency**: Single source of truth prevents desyncs
2. **Security**: Clients can't manipulate game state
3. **Fairness**: Server validates all moves (turn order, valid squares)
4. **Conflict Resolution**: Server processes moves sequentially

### Operational Transform (Simplified)
While not full OT (like Google Docs), the chaos mode demonstrates:
- **Concurrent operations**: Multiple clients sending moves
- **Server sequencing**: Server processes in order received
- **Broadcast synchronization**: All clients get same update sequence

---

## 🐛 Troubleshooting

### "Connection failed" / "Disconnected"
- Ensure WebSocket server is running on `ws://localhost:8080`
- Check console for errors
- Restart the server: `cd server && npm start`

### "Game is full"
- Maximum 2 players allowed
- Wait for a player to disconnect or restart the server

### Board not updating
- Check browser console for WebSocket messages
- Ensure it's your turn (ODD or EVEN)
- Refresh the page to reconnect

---

## 📦 Project Structure

```
tic-tac-toe-ai/
├── server/
│   ├── server.js          # WebSocket server
│   └── package.json       # Server dependencies
├── src/
│   ├── App.tsx            # Main game component & WebSocket logic
│   ├── components/
│   │   ├── Board.tsx      # 5×5 grid component
│   │   └── Square.tsx     # Individual square with styling
│   └── utils/
│       └── gameLogic.ts   # (legacy - server now handles this)
└── README.md              # This file!
```

---

## 🎓 Learning Outcomes

This project demonstrates:
1. **Real-time multiplayer** with WebSockets
2. **Server authority** pattern for game state
3. **Event-driven architecture**
4. **Operational transform** concepts (chaos mode)
5. **React hooks** (useState, useEffect, useRef)
6. **TypeScript** for type safety
7. **Tailwind CSS** for responsive UI

---

## 🚧 Future Enhancements

- [ ] Spectator mode
- [ ] Game replay/history
- [ ] Matchmaking system
- [ ] Leaderboard/stats tracking
- [ ] Mobile responsive design improvements
- [ ] Sound effects
- [ ] AI opponent option
- [ ] Custom board sizes (3×3, 7×7, etc.)

---

## 📄 License

MIT License - Feel free to use and modify!

---

## 👨‍💻 Author

Built with ❤️ using React, TypeScript, WebSocket, and Tailwind CSS

**Enjoy the game! May the odds (or evens) be ever in your favor! 🎲**
