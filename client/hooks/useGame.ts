"use client";

import { useRef, useState, useCallback, useEffect } from "react";
import { GameState, ServerMessage, ClientMessage } from "@/lib/types";

const WS_URL = "ws://localhost:8000";

const initialState: GameState = {
  myId: null,
  opponentId: null,
  roomId: null,
  role: null,
  innings: 1,
  myScore: 0,
  opponentScore: 0,
  myWickets: 1,
  opponentWickets: 1,
  remainingBalls: 6,
  myChoice: null,
  lastReveal: null,
  winner: null,
  phase: "idle",
};

export function useGame() {
  const ws = useRef<WebSocket | null>(null);
  const myIdRef = useRef<string | null>(null);
  const [game, setGame] = useState<GameState>(initialState);

  const send = useCallback((msg: ClientMessage) => {
    if (ws.current?.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify(msg));
    }
  }, []);

  const connect = useCallback(() => {
    if (ws.current) {
      ws.current.close();
    }

    const socket = new WebSocket(WS_URL);
    ws.current = socket;

    setGame((g) => ({ ...g, phase: "searching" }));

    socket.onopen = () => {
      send({ message: "start-match" });
    };

    socket.onmessage = (event) => {
      const msg: ServerMessage = JSON.parse(event.data);

      setGame((prev) => {
        switch (msg.type) {
          case "match-found": {
            myIdRef.current = prev.myId; 
            return {
              ...prev,
              opponentId: msg.opponent,
              roomId: msg.roomId,
              role: msg.role,
              phase: "role-reveal", // Initially show role reveal
            };
          }

          case "start-selection": {
            return {
              ...prev,
              myChoice: null,
              lastReveal: null,
              phase: "selecting",
              selectionLimit: msg.limit,
            };
          }

          case "reveal": {
            return {
              ...prev,
              lastReveal: {
                myChoice: prev.myChoice ?? 0,
                opponentChoice: prev.myChoice === msg.p1Choice ? msg.p2Choice : msg.p1Choice,
              },
              phase: "revealing",
            };
          }

          case "game-update": {
            const amBatting = prev.role === "batting";
            const isBattingNow = msg.innings === 1 ? amBatting : !amBatting;
            const isInningsChange = prev.innings === 1 && msg.innings === 2;

            return {
              ...prev,
              innings: msg.innings,
              myScore: isBattingNow ? msg.p1Score : msg.p2Score,
              opponentScore: isBattingNow ? msg.p2Score : msg.p1Score,
              myWickets: msg.p1Wicket,
              opponentWickets: msg.p2Wicket,
              remainingBalls: msg.remainingBalls,
              phase: isInningsChange ? "innings-break" : prev.phase,
            };
          }

          case "game-over": {
            return {
              ...prev,
              myScore: msg.p1Score,
              opponentScore: msg.p2Score,
              winner: msg.winner === null ? "draw" : msg.winner,
              phase: "game-over",
            };
          }

          default:
            return prev;
        }
      });
    };

    socket.onclose = () => {
      setGame((g) =>
        g.phase !== "game-over" ? { ...g, phase: "idle" } : g
      );
    };
  }, [send]);

  const submitMove = useCallback(
    (number: number) => {
      setGame((g) => ({ ...g, myChoice: number }));
      send({ message: "submit-move", number });
    },
    [send]
  );

  const reset = useCallback(() => {
    ws.current?.close();
    ws.current = null;
    myIdRef.current = null;
    setGame(initialState);
  }, []);

  useEffect(() => {
    return () => {
      ws.current?.close();
    };
  }, []);

  return { game, connect, submitMove, reset };
}
