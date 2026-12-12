import { useEffect, useState } from "react";
import { ArrowRightLeft } from "lucide-react";
import api from "../services/api";

export default function TransferComplaint({
  groupId,
  onTransferred
}) {
  const [departments, setDepartments] = useState([]);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get("/department/departments")
      .then(res => setDepartments(res.data))
      .catch(() => setError("Unable to load departments"));
  }, []);

  const transfer = async e => {
    e.preventDefault();
    setBusy(true);

    try {
      const data = Object.fromEntries(
        new FormData(e.currentTarget)
      );

      const res = await api.patch(
        `/department/groups/${groupId}/transfer`,
        data
      );

      alert(res.data.message);
      onTransferred();

    } catch (err) {
      setError(
        err.response?.data?.message || "Transfer failed"
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 mt-5">

      <h3 className="font-bold text-amber-800">
        Incorrect Department Assignment?
      </h3>

      <p className="text-sm text-amber-700 my-3">
        Transfer this complaint directly to the appropriate department.
        No admin approval required.
      </p>

      <button
        onClick={() => setOpen(!open)}
        className="bg-amber-600 text-white rounded-xl px-4 py-3 flex gap-2"
      >
        <ArrowRightLeft size={20} />
        Transfer Complaint
      </button>

      {error && <p className="error">{error}</p>}

      {open && (
        <form onSubmit={transfer} className="mt-5">

          <label>Transfer To</label>

          <select name="departmentId" required>
            <option value="">Select correct department</option>

            {departments.map(d => (
              <option key={d._id} value={d._id}>
                {d.name}
              </option>
            ))}

          </select>

          <label>Reason for Transfer</label>

          <textarea
            name="reason"
            minLength={10}
            maxLength={1000}
            rows={3}
            required
          />

          <button disabled={busy} className="primary-btn">
            {busy ? "Transferring..." : "Confirm Transfer"}
          </button>

        </form>
      )}

    </div>
  );
}