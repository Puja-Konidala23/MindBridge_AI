import { io } from "socket.io-client";

export function connectSocket() {
  return io(
    import.meta.env.VITE_API_URL.replace(/\/api\/?$/, ""),
    {
      auth: {
        token: sessionStorage.getItem("token")
      }
    }
  );
}