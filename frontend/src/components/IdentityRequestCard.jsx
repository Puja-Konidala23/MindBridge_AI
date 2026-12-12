import { useState } from "react";
import { ShieldAlert, Send, CheckCircle } from "lucide-react";
import api from "../services/api";

export default function IdentityRequestCard({ complaint }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async e => {
    e.preventDefault();
    setBusy(true);
    setError("");

    try {
      await api.post("/disclosures/request", {
        complaintId: complaint._id,
        reason
      });

      setSuccess(true);
      setOpen(false);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to submit request"
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="bg-red-50 border border-red-200 rounded-2xl p-5 mt-5">

      <h3 className="font-bold text-red-800 flex items-center gap-2">
        <ShieldAlert size={22} />
        Report Platform Misuse
      </h3>

      <p className="text-sm text-red-700 my-3">
        Request confidential identity access if this
        complaint contains abusive or threatening content
        authored by the student.
      </p>

      {success ? (
        <div className="bg-green-50 text-green-700 p-4 rounded-xl flex gap-3">
          <CheckCircle />
          Request submitted to administrator.
        </div>
      ) : (
        <button
          onClick={() => setOpen(!open)}
          className="bg-red-600 text-white px-5 py-3 rounded-xl"
        >
          {open ? "Cancel Request" : "Request Identity Reveal"}
        </button>
      )}

      {open && (
        <form onSubmit={submit}
          className="bg-white rounded-xl p-5 mt-5">

          <label>Complaint Evidence</label>

          <div className="bg-slate-100 p-4 rounded-xl mb-5 whitespace-pre-wrap">
            {complaint.description}
          </div>

          <label>Reason for Identity Disclosure</label>

          <textarea
            value={reason}
            onChange={e => setReason(e.target.value)}
            placeholder="Explain the suspected misuse and why identity access is necessary..."
            minLength={20}
            maxLength={1000}
            rows={4}
            required
          />

          {error && (
            <p className="text-red-600 my-3">{error}</p>
          )}

          <button
            disabled={busy}
            className="primary-btn flex gap-2 items-center"
          >
            <Send size={18} />
            {busy ? "Submitting..." : "Submit to Administrator"}
          </button>

        </form>
      )}

    </div>
  );
}