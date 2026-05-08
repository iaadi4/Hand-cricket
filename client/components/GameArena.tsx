"use client";

import { GameState } from "@/lib/types";
import { Loader2 } from "lucide-react";
import { useState, useEffect } from "react";

interface GameArenaProps {
  game: GameState;
  onSubmitMove: (n: number) => void;
}

export function GameArena({ game, onSubmitMove }: GameArenaProps) {
  const isSelecting = game.phase === "selecting";
  const isRevealing = game.phase === "revealing";
  const waitingForOpponent = isSelecting && game.myChoice !== null;

  const myCurrentRole = game.innings === 1 ? game.role : (game.role === "batting" ? "bowling" : "batting");
  const oppCurrentRole = myCurrentRole === "batting" ? "bowling" : "batting";

  const [timeLeft, setTimeLeft] = useState(5);

  useEffect(() => {
    if (isSelecting && !waitingForOpponent && game.selectionLimit) {
      setTimeLeft(game.selectionLimit);
      const timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSelecting, waitingForOpponent, game.selectionLimit]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="w-full max-w-lg rounded-xl border bg-card text-card-foreground shadow">
        <div className="flex flex-col space-y-1.5 p-6 border-b">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm font-medium leading-none">Innings</p>
              <p className="text-2xl font-bold">{game.innings}</p>
            </div>
            <div className="text-center">
              <p className="text-sm font-medium leading-none text-muted-foreground">Balls Left</p>
              <p className="text-2xl font-bold">{game.remainingBalls}</p>
            </div>
            <div className="text-right">
              <p className="text-sm font-medium leading-none">Target</p>
              <p className="text-2xl font-bold">{game.innings === 2 ? game.opponentScore + 1 : "-"}</p>
            </div>
          </div>
        </div>

        <div className="p-6 flex flex-col gap-8">
          {/* Players */}
          <div className="flex justify-between items-center">
            <div className="space-y-1">
              <p className="text-sm font-medium leading-none">Opponent</p>
              <p className="text-sm text-muted-foreground">{game.opponentScore} runs • {game.opponentWickets} wkts</p>
            </div>
            <div className="inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold">
              {oppCurrentRole === "batting" ? "Batting" : "Bowling"}
            </div>
          </div>

          <div className="flex justify-between items-center">
            <div className="space-y-1">
              <p className="text-sm font-medium leading-none">You</p>
              <p className="text-sm text-muted-foreground">{game.myScore} runs • {game.myWickets} wkts</p>
            </div>
            <div className="inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold">
               {myCurrentRole === "batting" ? "Batting" : "Bowling"}
            </div>
          </div>

          {/* Arena */}
          <div className="rounded-lg border bg-muted/50 p-8 flex flex-col items-center justify-center min-h-[250px]">
             {isSelecting && !waitingForOpponent && (
                <div className="flex flex-col items-center gap-4 w-full">
                  <div className="flex items-center justify-between w-full max-w-[200px]">
                    <p className="text-sm font-semibold text-muted-foreground">Select move</p>
                    <p className={`text-sm font-bold ${timeLeft <= 3 ? "text-destructive animate-pulse" : "text-primary"}`}>
                      {timeLeft}s
                    </p>
                  </div>
                  <div className="grid grid-cols-3 gap-4 w-full max-w-[200px]">
                    {[1,2,3,4,5,6].map(n => (
                      <button
                        key={n}
                        onClick={() => onSubmitMove(n)}
                        className="inline-flex cursor-pointer items-center justify-center rounded-md text-lg font-medium transition-colors border shadow-sm hover:bg-accent hover:text-accent-foreground h-16 bg-background"
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>
             )}

             {waitingForOpponent && (
               <div className="flex flex-col items-center gap-4 text-muted-foreground">
                 <Loader2 className="h-8 w-8 animate-spin" />
                 <p className="text-sm font-medium">Waiting for opponent...</p>
               </div>
             )}

             {isRevealing && game.lastReveal && (
               <div className="flex flex-col items-center gap-6 w-full">
                 <p className="text-2xl font-bold tracking-tight text-center">
                   {game.lastReveal.myChoice === game.lastReveal.opponentChoice 
                     ? "WICKET!" 
                     : `+${game.role === "batting" ? game.lastReveal.myChoice : game.lastReveal.opponentChoice} RUNS`}
                 </p>
                 <div className="flex justify-around w-full mt-4">
                   <div className="text-center">
                     <p className="text-sm text-muted-foreground mb-1">You</p>
                     <p className="text-4xl font-bold">{game.lastReveal.myChoice}</p>
                   </div>
                   <div className="text-center">
                     <p className="text-sm text-muted-foreground mb-1">Opponent</p>
                     <p className="text-4xl font-bold">{game.lastReveal.opponentChoice}</p>
                   </div>
                 </div>
               </div>
             )}
             
             {!isSelecting && !isRevealing && (
                <div className="flex flex-col items-center gap-4 text-muted-foreground">
                  <Loader2 className="h-8 w-8 animate-spin" />
                  <p className="text-sm font-medium">Preparing next ball...</p>
                </div>
             )}
          </div>
        </div>
      </div>
    </div>
  );
}
