# Hand Cricket 🏏

A real-time multiplayer Hand Cricket game built with Next.js and WebSocket.
I was bored.

## Setup

**Install dependencies:**
```bash
cd client && pnpm install
cd ../ws-server && pnpm install
```

**Run development servers:**

Terminal 1 (WebSocket Server):
```bash
cd ws-server
pnpm dev
```

Terminal 2 (Client):
```bash
cd client
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) to play.

## How to Play

Two players compete across two innings. Each round:
1. Both players simultaneously choose a number (0-6)
2. If numbers match, the batter is out
3. If different, batter scores the chosen number
4. Highest total score after both innings wins

## Project Structure

```
hand-cricket/
├── client/          # Next.js frontend
│   ├── app/
│   ├── components/
│   ├── hooks/
│   └── lib/
└── ws-server/       # WebSocket server
    └── src/
```
