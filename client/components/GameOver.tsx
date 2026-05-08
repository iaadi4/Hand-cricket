"use client";

import { GameState } from "@/lib/types";

interface GameOverProps {
  game: GameState;
  onPlayAgain: () => void;
}

export function GameOver({ game, onPlayAgain }: GameOverProps) {
  const isDraw = game.winner === "draw";
  const iWon = game.myScore > game.opponentScore;
  const result = isDraw ? "Draw" : iWon ? "Victory" : "Defeat";

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-md rounded-xl border bg-card text-card-foreground shadow text-center p-6 space-y-8">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">{result}</h2>
          <p className="text-muted-foreground mt-2">Well played!</p>
        </div>

        <div className="flex justify-around items-center rounded-lg border p-6 bg-muted/50">
          <div>
            <p className="text-sm text-muted-foreground mb-2">You</p>
            <p className="text-5xl font-bold">{game.myScore}</p>
          </div>
          <div className="text-xl font-medium text-muted-foreground">vs</div>
          <div>
            <p className="text-sm text-muted-foreground mb-2">Opponent</p>
            <p className="text-5xl font-bold">{game.opponentScore}</p>
          </div>
        </div>

        <button
          onClick={onPlayAgain}
          className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground shadow hover:bg-primary/90 h-10 px-4 py-2 w-full cursor-pointer"
        >
          Play Again
        </button>
      </div>
    </div>
  );
}
