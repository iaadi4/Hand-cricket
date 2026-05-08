// WebSocket message types (server → client)
export type ServerMessage =
  | { type: "match-found"; opponent: string; roomId: string; role: "batting" | "bowling" }
  | { type: "start-selection"; limit: number }
  | { type: "reveal"; p1Choice: number; p2Choice: number }
  | { type: "game-update"; innings: number; p1Score: number; p2Score: number; p1Wicket: number; p2Wicket: number; remainingBalls: number }
  | { type: "game-over"; winner: string | null; p1Score: number; p2Score: number; p1Wicket: number; p2Wicket: number };

// WebSocket message types (client → server)
export type ClientMessage =
  | { message: "start-match" }
  | { message: "submit-move"; number: number };

export type GamePhase =
  | "idle"
  | "searching"
  | "match-found"
  | "role-reveal"
  | "selecting"
  | "revealing"
  | "innings-break"
  | "game-over";

export interface GameState {
  myId: string | null;
  opponentId: string | null;
  roomId: string | null;
  role: "batting" | "bowling" | null;
  innings: number;
  myScore: number;
  opponentScore: number;
  myWickets: number;
  opponentWickets: number;
  remainingBalls: number;
  myChoice: number | null;
  lastReveal: { myChoice: number; opponentChoice: number } | null;
  winner: string | null; // "me" | "opponent" | "draw"
  phase: GamePhase;
  selectionLimit?: number;
}
