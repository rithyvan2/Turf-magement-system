import { io } from "socket.io-client";

const socket = io(undefined, {
  autoConnect: true,
  withCredentials: true,
  path: "/socket.io",
  transports: ["websocket", "polling"],
});

export default socket;