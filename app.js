import express from "express";
import { createServer } from "http";
import { WebSocketServer } from "ws";

const app = express();
const server = createServer(app);

app.use(express.static("public"));

const PORT = process.env.PORT || 3000;

app.get("/", (req, res) => {
  res.sendFile(__dirname + "/public/index.html");
});

const wss = new WebSocketServer({ server });

let picoSocket = null;
const browserSockets = new Set(); // track webpage connections

wss.on("connection", (ws) => {
  console.log("New client connected");

  // Add all clients initially
  browserSockets.add(ws);

  ws.on("message", (message) => {
    const data = JSON.parse(message);
    console.log("Received:", data);

    // Pico identifies itself
    if (data.type === "pico_hello") {
      picoSocket = ws;
      browserSockets.delete(ws); // remove Pico from web clients
      console.log("Pico connected");
      return;
    }

    // Message from website → forward to Pico
    if (data.from === "web" && picoSocket && picoSocket.readyState === 1) {
      picoSocket.send(JSON.stringify(data));
      console.log("Forwarded to Pico:", data);
      return;
    }

    // Message from Pico → broadcast to all webpages
    if (ws === picoSocket) {
      browserSockets.forEach((client) => {
        if (client.readyState === 1) {
          client.send(JSON.stringify(data));
        }
      });
    }
  });

  ws.on("close", () => {
    if (ws === picoSocket) {
      picoSocket = null;
      console.log("Pico disconnected");
    }
    browserSockets.delete(ws);
  });
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on http://192.168.1.22:${PORT}`);
});
