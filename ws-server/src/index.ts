import WebSocket, { WebSocketServer } from "ws";

const wss = new WebSocketServer({
    port: 8000
})

interface Game {
    socket: GameSocket
    type: number
}

interface GameSocket extends WebSocket {
    id: string;
}

const queue: Game[] = [];
const activeMatches: Record<string, (WebSocket | undefined)[]> = {};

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
                    const player1 = queue.shift();
                    const player2 = queue.shift();

                    const randomRoomId = crypto.randomUUID();

                    activeMatches[randomRoomId] = [player1?.socket, player2?.socket];

                    player1?.socket.send(JSON.stringify({
                        type: 'match-found',
                        opponentId: player2?.socket.id,
                        roomId: randomRoomId
                    }));

                    player2?.socket.send(JSON.stringify({
                        type: 'match-found',
                        opponentId: player1?.socket.id,
                        roomId: randomRoomId
                    }));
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