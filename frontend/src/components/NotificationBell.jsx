
import { useEffect, useState } from "react";
import { Bell, CheckCheck, X } from "lucide-react";
import api from "../services/api";
import { connectSocket } from "../services/socket";
import { useNavigate } from "react-router-dom";

export default function NotificationBell() {
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  // Load notifications and connect socket
  useEffect(() => {
    const socket = connectSocket();

    api.get("/notifications")
      .then(res => {
        setItems(previous => {
          const merged = [...previous, ...res.data];

          return [...new Map(
            merged.map(n => [n._id, n])
          ).values()].sort(
            (a, b) =>
              new Date(b.createdAt) - new Date(a.createdAt)
          );
        });
      })
      .catch(() => {
        setError("Unable to load notifications");
      });

    socket.on("notification", notification => {
      setItems(previous => [
        notification,
        ...previous.filter(n => n._id !== notification._id)
      ]);

      setToast(notification);
    });

    return () => {
      socket.off("notification");
      socket.disconnect();
    };
  }, []);

  // Automatically hide toast
  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(() => {
      setToast(null);
    }, 6000);

    return () => clearTimeout(timer);
  }, [toast]);

  // Count unread notifications
  const unread = items.filter(n => !n.read).length;

  // Mark all notifications as read
  const readAll = async () => {
    try {
      await api.patch("/notifications/read-all");

      setItems(previous =>
        previous.map(n => ({ ...n, read: true }))
      );
    } catch {
      setError("Unable to update notifications");
    }
  };

  // Notification border colors
  const colors = {
    critical: "border-red-500",
    warning: "border-amber-500",
    success: "border-green-500",
    info: "border-indigo-500"
  };

  // Open notification reference
  const openNotification = (notification) => {
    if (!notification.resourceId) return;

    const path = window.location.pathname;

    if (path === "/counsellor" || path === "/admin") {
      navigate(
        `${path}?reference=${encodeURIComponent(notification.resourceId)}`
      );

      setOpen(false);
      setToast(null);
    }
  };

  return (
    <div className="relative">

      {/* Notification Bell */}
      <button
        onClick={() => setOpen(!open)}
        className="relative p-2 rounded-xl hover:bg-slate-100"
        aria-label="Notifications"
        aria-expanded={open}
      >
        <Bell size={23} />

        {unread > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-600 text-white rounded-full text-xs px-1.5">
            {unread}
          </span>
        )}
      </button>

      {/* Notification Dropdown */}
      {open && (
        <div className="absolute right-0 top-12 w-80 max-w-[85vw] bg-white shadow-2xl border border-slate-200 rounded-2xl z-50">

          {/* Header */}
          <div className="flex justify-between items-center p-4 border-b border-slate-200">

            <h3 className="font-bold">
              Notifications
            </h3>

            <button
              onClick={readAll}
              title="Mark all as read"
              aria-label="Mark all as read"
              className="text-indigo-600"
            >
              <CheckCheck size={21} />
            </button>

          </div>

          {/* Notification List */}
          <div className="max-h-96 overflow-y-auto">

            {error && (
              <p className="p-4 text-red-600">
                {error}
              </p>
            )}

            {items.length === 0 && !error && (
              <p className="text-slate-500 p-6 text-center">
                No notifications
              </p>
            )}

            {items.map(n => (
              <div
                key={n._id}
                onClick={() => openNotification(n)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    openNotification(n);
                  }
                }}
                className={`p-4 border-b border-l-4 border-b-slate-100 cursor-pointer hover:bg-slate-50 ${
                  colors[n.type] || "border-slate-300"
                } ${
                  n.read ? "bg-white" : "bg-indigo-50"
                }`}
              >

                <h4 className="font-semibold text-sm">
                  {n.title}
                </h4>

                <p className="text-sm text-slate-600 mt-1">
                  {n.message}
                </p>

                {n.resourceId && (
                  <p className="text-indigo-600 text-xs font-semibold mt-2">
                    View Reference: {n.resourceId} →
                  </p>
                )}

                <p className="text-xs text-slate-400 mt-2">
                  {new Date(n.createdAt).toLocaleString()}
                </p>

              </div>
            ))}

          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 max-w-[85vw] w-80 bg-white shadow-2xl rounded-xl p-5 border-l-4 z-50 ${
            colors[toast.type] || "border-slate-300"
          }`}
        >

          <div className="flex justify-between gap-3">

            <h3 className="font-bold">
              {toast.title}
            </h3>

            <button
              onClick={() => setToast(null)}
              aria-label="Close notification"
            >
              <X size={18} />
            </button>

          </div>

          <p className="text-sm text-slate-600 mt-2">
            {toast.message}
          </p>

        </div>
      )}

    </div>
  );
}
