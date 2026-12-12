import { useEffect, useState } from "react";
import api from "../../services/api";

export default function MessageModeration() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const res = await api.get("/admin/messages/pending");
      setItems(res.data);
    } catch {
      setError("Unable to load messages");
    }
  };

  useEffect(() => {
    load();
  }, []);

  const approve = async (e, id) => {
    e.preventDefault();

    try {
      await api.patch(`/admin/messages/${id}/approve`, {
        message: new FormData(e.currentTarget).get("message")
      });

      await load();

    } catch {
      setError("Approval failed");
    }
  };

  return (
    <div className="panel mt-8">

      <h2 className="text-2xl font-bold mb-4">
        Anonymous Message Moderation
      </h2>

      {error && <p className="error">{error}</p>}

      <button onClick={load}
        className="text-indigo-600 mb-4">
        Refresh
      </button>

      {!items.length && <p>No pending messages.</p>}

      {items.map(m => (
        <form key={m._id}
          onSubmit={e => approve(e, m._id)}
          className="border border-slate-200 p-4 rounded-xl mb-4">

          <label>Remove identifying details</label>

          <textarea
            name="message"
            defaultValue={m.message}
            rows={4}
            required
          />

          <button className="primary-btn">
            Approve Anonymous Message
          </button>

        </form>
      ))}

    </div>
  );
}