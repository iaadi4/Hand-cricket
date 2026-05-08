import WebSocket, { WebSocketServer } from "ws";

const wss = new WebSocketServer({
    port: 8000
})

interface Game {
    socket: GameSocket
    type: number
}

interface GameSocket extends WebSocket {
    id: string,
    roomId: string
}

interface GameState {
    roomId: string,
    format: number,
    innings: number,
    player1: GameSocket,
    player2: GameSocket,
    batterId: string,
    bowlerId: string,
    p1Score: number,
    p2Score: number,
    p1Wicket: number,
    p2Wicket: number,
    remainingBowls: number,
    choices: {
        [playerId: string]: number | null;
    }
    currentTimer: NodeJS.Timeout | null;
}

const queue: Game[] = [];
const activeMatches: Record<string, GameState> = {};

function gameOver(game: GameState) {
    let winner = null;
    if(game.p1Score > game.p2Score) {
        winner = game.player1.id;
    } else if(game.p2Score > game.p1Score) {
        winner = game.player2.id;
    }

    const gameOverPayload = () => JSON.stringify({
        type: "game-over",
        winner,
        p1Score: game.p1Score,
        p2Score: game.p2Score,
        p1Wicket: game.p1Wicket,
        p2Wicket: game.p2Wicket,
    })

    game.player1.send(gameOverPayload());
    game.player2.send(gameOverPayload());

    delete activeMatches[game.roomId];
}

function gameUpdate(game: GameState) {
    const updatePayload = () => JSON.stringify({
        type: "game-update",
        innings: game.innings,
        p1Score: game.p1Score,
        p2Score: game.p2Score,
        p1Wicket: game.p1Wicket,
        p2Wicket: game.p2Wicket,
        remainingBalls: game.remainingBowls
    })

    game.player1.send(updatePayload());
    game.player2.send(updatePayload());
}

function startSelectionPhase(roomId: string) {
    const game = activeMatches[roomId] as GameState;
    if(!game) return;

    game.choices[game.player1.id] = null;
    game.choices[game.player2.id] = null;

    const payload = JSON.stringify({
        type: "start-selection",
        limit: 5
    })

    game.player1.send(payload);
    game.player2.send(payload);

    game.currentTimer = setTimeout(() => {
        resolveBall(roomId);
    }, 5000)
}

function resolveBall(roomId: string) {
    const game = activeMatches[roomId];
    
    if(!game) return;

    const p1Choice = game.choices[game.player1.id] || 0;
    const p2Choice = game.choices[game.player2.id] || 0;

    const revealPayload = JSON.stringify({
        type: "reveal",
        p1Choice,
        p2Choice
    });
    game.player1.send(revealPayload);
    game.player2.send(revealPayload);

    const batsmen = game.batterId == game.player1.id ? game.player1 : game.player2;

    game.remainingBowls--;

    if(p1Choice != 0 && p2Choice != 0 && p1Choice == p2Choice) {
        if(batsmen.id == game.player1.id) {
            game.p1Wicket--;
            if(game.p1Wicket == 0 && game.innings == 2) {
                return gameOver(game);
            }
        } else {
            game.p2Wicket--;
            if(game.p2Wicket == 0 && game.innings == 2) {
                return gameOver(game);
            }
        }
        if (game.p1Wicket == 0 || game.p2Wicket == 0) {
            game.innings = 2;
            [game.batterId, game.bowlerId] = [game.bowlerId, game.batterId];
            game.remainingBowls = game.format == 1 ? 6 : 30;
            gameUpdate(game);
        }
    } else {
        if(batsmen.id == game.player1.id) {
            game.p1Score += p1Choice!;
            gameUpdate(game);

            if(game.innings == 2 && game.p1Score > game.p2Score) {
                return gameOver(game);
            }
        } else {
            game.p2Score += p2Choice!;
            gameUpdate(game);

            if(game.innings == 2 && game.p2Score > game.p1Score) {
                return gameOver(game);
            }
        }
    }

    if(game.remainingBowls == 0 && game.innings == 2) {
        return gameOver(game);
    } else if(game.remainingBowls == 0 && game.innings == 1) {
        game.innings = 2;
        [game.batterId, game.bowlerId] = [game.bowlerId, game.batterId];
        game.remainingBowls = game.format == 1 ? 6 : 30;
        gameUpdate(game);
    }

    setTimeout(() => {
        startSelectionPhase(roomId);
    }, 3000);
}

wss.on('connection', function connection(ws: WebSocket) {
    const randomId = crypto.randomUUID();

    const gameSocket = ws as GameSocket;
    gameSocket.id = randomId;

    gameSocket.on('message', (message: any) => {
        try {
            const data = JSON.parse(message);

            if(data.message == 'start-match') {
                queue.push({ socket: gameSocket, type: 1 });

                if(queue.length >= 2) {
                    const player1 = queue.shift()?.socket;
                    const player2 = queue.shift()?.socket;

                    const isP1Batter = Math.random() > 0.5;
                    const batter = isP1Batter ? player1!.id : player2!.id;
                    const bowler = isP1Batter ? player2!.id : player1!.id;

                    const randomRoomId = crypto.randomUUID();

                    activeMatches[randomRoomId] = {
                        roomId: randomRoomId,
                        format: 1,
                        innings: 1,
                        player1: player1!,
                        player2: player2!,
                        batterId: batter,
                        bowlerId: bowler,
                        p1Score: 0,
                        p2Score: 0,
                        p1Wicket: 1,
                        p2Wicket: 1,
                        remainingBowls: 6,
                        choices: {
                            [player1!.id]: null,
                            [player2!.id]: null
                        },
                        currentTimer: null
                    };

                    player1!.roomId = randomRoomId;
                    player2!.roomId = randomRoomId;

                    const startPayload = (socket: GameSocket, opponent: GameSocket) => JSON.stringify({
                        type: "match-found",
                        opponent: opponent.id,
                        roomId: socket.roomId,
                        role: socket.id === batter ? 'batting' : 'bowling'
                    });

                    player1!.send(startPayload(player1!, player2!));
                    player2!.send(startPayload(player2!, player1!));

                    startSelectionPhase(randomRoomId);
                }
            } else if(data.message == "submit-move") {
                const roomId = gameSocket.roomId;
                const game = activeMatches[roomId];

                if(game) {
                    game.choices[gameSocket.id] = Math.max(1, Math.min(6, data.number));

                    const p1Finished = game.choices[game.player1.id] !== null;
                    const p2Finished = game.choices[game.player2.id] !== null;

                    if(p1Finished && p2Finished) {
                        if(game.currentTimer) clearTimeout(game.currentTimer);
                        resolveBall(roomId);
                    }
                }
            }

        } catch(error) {
            console.log(error);
        }
    })

    gameSocket.on('close', () => {
        console.log(`Player disconnected ${gameSocket.id}`)

        const index = queue.findIndex(q => q.socket.id === gameSocket.id);
        if(index != -1) queue.splice(index, 1);
    })
})