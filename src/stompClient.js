import SockJS from "sockjs-client";
import { Client } from "@stomp/stompjs";

const token = localStorage.getItem("token");

export const stompClient = new Client({
  webSocketFactory: () => new SockJS("http://localhost:8080/ws"),
  connectHeaders: { Authorization: `Bearer ${token}` },
  debug: (msg) => console.log("STOMP", msg),
  reconnectDelay: 5000,
  onConnect: () => console.log("STOMP Connected"),
  onDisconnect: () => console.log("STOMP Disconnected"),
  onWebSocketError: (err) => console.error("WebSocket error:", err)
});
stompClient.activate();