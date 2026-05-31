// server.js
const WebSocket = require('ws');
const PORT = process.env.PORT || 8080;
const wss = new WebSocket.Server({ port: PORT });

// دفتر لحفظ الجلسات النشطة (Peer ID -> Socket)
const clients = new Map();

wss.on('connection', (ws) => {
    let clientId = null;

    ws.on('message', (message) => {
        try {
            const packet = JSON.parse(message);
            
            // تسجيل الموبايل فور اتصاله بالإنترنت
            if (packet.route_type === "REGISTER") {
                clientId = packet.sender_name;
                clients.set(clientId, ws);
                console.log(`Global Node Registered: ${clientId}`);
                return;
            }

            // توجيه الحزم المشفرة عبر الإنترنت للمستلم الصحيح
            const targetId = packet.destination_id;
            const targetSocket = clients.get(targetId);

            if (targetSocket && targetSocket.readyState === WebSocket.OPEN) {
                targetSocket.send(JSON.stringify(packet));
            }
        } catch (e) {
            console.error("Error routing global packet:", e);
        }
    });

    ws.on('close', () => {
        if (clientId) {
            clients.delete(clientId);
            console.log(`Global Node Disconnected: ${clientId}`);
        }
    });
});

console.log(`MeshChat Global Relay Server running on port ${PORT}`);
