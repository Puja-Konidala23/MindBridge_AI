import { useEffect, useState } from "react";
import api from "../../services/api";

export default function ModerationQueue() {
  const [items, setItems] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = async () => {
    try {
      const [a, b] = await Promise.all([
        api.get("/admin/moderation"),
        api.get("/admin/departments")
      ]);

      setItems(a.data);
      setDepartments(b.data);
    } catch {
      setError("Unable to load moderation queue");
    }
  };

  useEffect(() => {
    load();
  }, []);

  const approve = async (e, id) => {
    e.preventDefault();
    setBusy(true);
    setError("");

    try {
      const data = Object.fromEntries(
        new FormData(e.currentTarget)
      );

      await api.patch(`/admin/moderation/${id}`, data);
      await load();

    } catch (err) {
      setError(err.response?.data?.message || "Review failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="panel mt-8">

      <h2 className="text-2xl font-bold">
        Exceptional Cases — Human Review
      </h2>

      <p className="text-slate-500 my-3">
        Remove identifying details and verify routing before approval.
      </p>

      {error && <p className="error">{error}</p>}

      {items.length === 0 && <p>No pending complaints.</p>}

      {items.map(c => (
        <form
          key={c._id}
          onSubmit={e => approve(e, c._id)}
          className="border border-slate-200 rounded-2xl p-5 mt-5"
        >

          <div className="flex flex-wrap gap-3 mb-5">

            <span className="bg-indigo-50 text-indigo-700 px-3 py-1 rounded-lg">
              {c.category}
            </span>

            <span className="bg-red-50 text-red-700 px-3 py-1 rounded-lg">
              {c.urgency}
            </span>

            <span className="bg-purple-50 text-purple-700 px-3 py-1 rounded-lg">
              Priority: {c.priorityScore}
            </span>

          </div>

          <label>Review Title</label>

          <input name="title"
            defaultValue={c.title}
            required />

          <label>Review Description</label>

          <textarea name="description"
            defaultValue={c.description}
            rows={5}
            required />

          <label>Review Location</label>

          <input name="location"
            defaultValue={c.location || ""} />

          <label>Assign Department</label>

          <select name="departmentId"
            defaultValue={c.departmentId || ""}
            required>

            <option value="">Select department</option>

            {departments.map(d => (
              <option key={d._id} value={d._id}>
                {d.name}
              </option>
            ))}

          </select>

          <p className="text-sm text-slate-500 mb-4">
            AI recommendation: {c.recommendedAction}
          </p>

          <button disabled={busy} className="primary-btn">
            Approve & Group Complaint
          </button>

        </form>
      ))}

    </div>
  );
}