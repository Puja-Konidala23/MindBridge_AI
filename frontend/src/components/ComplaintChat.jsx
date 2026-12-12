import { useEffect, useState } from "react";
import { MessageCircle, Send } from "lucide-react";
import api from "../services/api";

export default function ComplaintChat({ complaintId, role }) {
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = async () => {
    try {
      const res = await api.get(`/messages/${complaintId}`);
      setMessages(res.data);
    } catch {
      setError("Unable to load conversation");
    }
  };

  useEffect(() => {
    load();

    const timer = setInterval(load, 10000);

    return () => clearInterval(timer);
  }, [complaintId]);

  const send = async e => {
    e.preventDefault();

    if (!message.trim() || busy) return;

    setBusy(true);

    try {
      await api.post(`/messages/${complaintId}`, {
        message
      });

      setMessage("");
      setError("");
      await load();

    } catch {
      setError("Unable to send message");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="border border-slate-200 rounded-2xl p-4 mt-5">

      <h3 className="font-bold flex gap-2 items-center mb-4">
        <MessageCircle size={20} />
        Anonymous Conversation
      </h3>

      <p className="text-xs text-slate-500 mb-4">
        Do not share personal identifying information.
      </p>

      <div className="bg-slate-50 rounded-xl p-4 max-h-72 overflow-y-auto">

        {!messages.length && (
          <p className="text-slate-400">
            No messages yet.
          </p>
        )}

        {messages.map(m => (
          <div key={m._id}
            className={`flex mb-4 ${
              m.senderRole === role
                ? "justify-end"
                : "justify-start"
            }`}>

            <div className={`max-w-[85%] p-3 rounded-xl ${
              m.senderRole === role
                ? "bg-indigo-600 text-white"
                : "bg-white border border-slate-200"
            }`}>

              <p className="text-xs opacity-70 mb-1">
                {m.senderRole === "student"
                  ? "Anonymous Student"
                  : "Counsellor"}
              </p>

              <p className="text-sm whitespace-pre-wrap">
                {m.message}
              </p>

              {m.moderationStatus === "pending" && (
                <p className="text-xs mt-2 opacity-70">
                  Awaiting privacy review
                </p>
              )}

            </div>

          </div>
        ))}

      </div>

      {error && <p className="error">{error}</p>}

      <form onSubmit={send} className="mt-4">

        <textarea
          value={message}
          onChange={e => setMessage(e.target.value)}
          placeholder="Write a confidential message..."
          maxLength={2000}
          rows={2}
          required
        />

        <button disabled={busy}
          className="primary-btn flex items-center gap-2">
          <Send size={16} />
          Send Message
        </button>

      </form>

    </div>
  );
}