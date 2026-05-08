"use client";

import { useGame } from "@/hooks/useGame";
import { Landing } from "@/components/Landing";
import { GameArena } from "@/components/GameArena";
import { GameOver } from "@/components/GameOver";

export default function Home() {
  const { game, connect, submitMove, reset } = useGame();

  const phase = game.phase;

  // Landing states
  if (phase === "idle" || phase === "searching") {
    return <Landing onFindMatch={connect} isSearching={phase === "searching"} />;
  }

  // Game over
  if (phase === "game-over") {
    return <GameOver game={game} onPlayAgain={reset} />;
  }

  // All active game phases (match-found, role-reveal, selecting, revealing, innings-break)
  return <GameArena game={game} onSubmitMove={submitMove} />;
}
