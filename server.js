const WebSocket = require('ws');
const port = process.env.PORT || 8080;
const wss = new WebSocket.Server({ port: port });

// Store which room each client is in
const clients = new Map();

wss.on('connection', (ws) => {
    console.log('Device connected');

    ws.on('message', (message) => {
        const data = JSON.parse(message);

        // Assign device to a room (e.g., PIN code "123456")
        if (data.type === 'join') {
            clients.set(ws, data.room);
            return;
        }

        // Broadcast connection details (SDP/ICE) to the OTHER device in the same room
        const senderRoom = clients.get(ws);
        for (let [client, room] of clients.entries()) {
            if (client !== ws && room === senderRoom && client.readyState === WebSocket.OPEN) {
                client.send(message.toString());
            }
        }
    });

    ws.on('close', () => {
        clients.delete(ws);
        console.log('Device disconnected');
    });
});

console.log(`Signaling server running on port ${port}`);