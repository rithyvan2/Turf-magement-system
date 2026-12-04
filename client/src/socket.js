
import { io } from "socket.io-client";
import { SERVER_BASE_URL } from "./config";

const socket = io(SERVER_BASE_URL, {
  autoConnect: true,
  withCredentials: true,
  path: "/socket.io",
  transports: ["websocket", "polling"],
  reconnection: true,
  reconnectionAttempts: Infinity,
  reconnectionDelay: 1000,
  reconnectionDelayMax: 5000,
});

export default socket;
