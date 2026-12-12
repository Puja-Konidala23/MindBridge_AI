import { useState } from "react";
import { ShieldCheck, Send, AlertCircle } from "lucide-react";
import api from "../../services/api";

export default function SubmitComplaint({ onSuccess }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const submit = async e => {
    e.preventDefault();

    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));

    setBusy(true);
    setError("");
    setSuccess("");

    try {
      const res = await api.post("/complaints", data);

      setSuccess(`Submitted! Reference: ${res.data.complaintId}`);

      form.reset();
      onSuccess?.();

    } catch (err) {
      setError(err.response?.data?.message || "Submission failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="panel">

      <h2 className="text-2xl font-bold">Submit a Concern</h2>

      <div className="flex gap-3 bg-green-50 text-green-700 p-4 rounded-xl my-5">
        <ShieldCheck size={24} />
        <p>Your identity is hidden from departments by default.</p>
      </div>

      {error && <p className="error">{error}</p>}

      {success && (
        <p className="bg-green-50 text-green-700 p-4 rounded-xl mb-4">
          {success}
        </p>
      )}

      <label>Complaint Title</label>

      <input
        name="title"
        placeholder="Briefly describe your concern"
        minLength={5}
        maxLength={150}
        required
      />

      <label>Describe Your Concern</label>

      <textarea
        name="description"
        rows={6}
        minLength={20}
        maxLength={5000}
        placeholder="Explain what happened..."
        required
      />

      <label>Location (Optional)</label>

      <input
        name="location"
        maxLength={150}
        placeholder="Example: Library, Block A"
      />

      <div className="flex gap-3 bg-amber-50 text-amber-700 p-4 rounded-xl mb-5 text-sm">
        <AlertCircle size={24} />
        <p>
          Avoid including names, phone numbers, roll numbers
          or other identifying information.
          For immediate danger, contact emergency services.
        </p>
      </div>

      <button
        disabled={busy}
        className="primary-btn flex items-center gap-2"
      >
        <Send size={18} />
        {busy ? "Submitting..." : "Submit Anonymously"}
      </button>

    </form>
  );
}