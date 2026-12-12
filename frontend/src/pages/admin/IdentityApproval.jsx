import { useEffect, useState } from "react";
import {
  ShieldAlert,
  CheckCircle,
  XCircle,
  FileText
} from "lucide-react";

import api from "../../services/api";

export default function IdentityApproval() {
  const [requests, setRequests] = useState([]);
  const [reasons, setReasons] = useState({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const load = async () => {
    try {
      const res = await api.get("/disclosures/admin");
      setRequests(res.data);
    } catch {
      setMessage("Unable to load requests");
    }
  };

  useEffect(() => {
    load();
    const timer = setInterval(load, 3000);
    return () => clearInterval(timer);
  }, []);

  const review = async (id, status) => {
    const reason = reasons[id]?.trim();

    if (!reason || reason.length < 15) {
      setMessage("Enter a review reason of at least 15 characters.");
      return;
    }

    setBusy(true);

    try {
      await api.patch(`/disclosures/admin/${id}`, {
        status,
        reason
      });

      setMessage(
        status === "approved"
          ? "Identity access granted successfully."
          : "Identity request rejected."
      );

      await load();

    } catch (err) {
      setMessage(
        err.response?.data?.message ||
        "Unable to review request"
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="panel mt-8">

      <h2 className="text-2xl font-bold flex items-center gap-3">
        <ShieldAlert className="text-red-600" />
        Identity Disclosure Management
      </h2>

      <p className="text-slate-500 my-4">
        Review complaint evidence and authorize
        confidential identity access when justified.
      </p>

      {message && (
        <div className="bg-indigo-50 text-indigo-800 p-4 rounded-xl mb-5">
          {message}
        </div>
      )}

      {!requests.length && (
        <p className="text-slate-400 py-6">
          No identity disclosure requests.
        </p>
      )}

      {requests.map(r => (
        <div key={r._id}
          className="border border-slate-200 rounded-2xl p-6 mb-5">

          <div className="flex justify-between items-center">

            <h3 className="font-bold text-xl">
              {r.complaintId?.title || "Complaint"}
            </h3>

            <span className="bg-slate-100 rounded-full px-4 py-2 capitalize">
              {r.status}
            </span>

          </div>

          <p className="text-slate-500 text-sm mt-2">
            {r.complaintId?.complaintId}
          </p>

          <div className="bg-red-50 border border-red-200 p-5 rounded-xl my-5">

            <h4 className="font-bold text-red-700 flex gap-2 mb-3">
              <FileText size={20} />
              Student Message Evidence
            </h4>

            <p className="whitespace-pre-wrap">
              {r.complaintId?.description ||
                "Complaint content unavailable"}
            </p>

          </div>

          <div className="bg-slate-50 p-5 rounded-xl space-y-3">

            <p>
              <b>Counsellor:</b>{" "}
              {r.requestedBy?.email}
            </p>

            <p>
              <b>AI Category:</b>{" "}
              {r.complaintId?.category}
            </p>

            <p>
              <b>Disclosure Reason:</b>{" "}
              {r.reason}
            </p>

          </div>

          {r.status === "pending" && (
            <div className="mt-5">

              <p className="text-sm text-amber-700 bg-amber-50 p-4 rounded-xl mb-4">
                Confirm whether the student authored abusive
                content. Do not disclose identity merely because
                a student reported harassment or quoted abuse.
              </p>

              <label>Administrator Review Reason</label>

              <textarea
                value={reasons[r._id] || ""}
                onChange={e => setReasons(old => ({
                  ...old,
                  [r._id]: e.target.value
                }))}
                placeholder="Enter your investigation findings and justification..."
                rows={4}
                maxLength={1000}
              />

              <div className="flex flex-wrap gap-3">

                <button
                  disabled={
                    busy ||
                    !r.complaintId?.description ||
                    (reasons[r._id]?.trim().length || 0) < 15
                  }
                  onClick={() => review(r._id, "approved")}
                  className="bg-green-600 disabled:opacity-40 text-white px-5 py-3 rounded-xl flex gap-2"
                >
                  <CheckCircle size={20} />
                  Approve Identity Reveal
                </button>

                <button
                  disabled={
                    busy ||
                    (reasons[r._id]?.trim().length || 0) < 15
                  }
                  onClick={() => review(r._id, "rejected")}
                  className="bg-red-600 disabled:opacity-40 text-white px-5 py-3 rounded-xl flex gap-2"
                >
                  <XCircle size={20} />
                  Reject Request
                </button>

              </div>

            </div>
          )}

          {r.status === "approved" && (
            <p className="bg-green-50 text-green-700 p-4 rounded-xl mt-5">
              Identity access authorized for the requesting
              counsellor.
            </p>
          )}

          {r.status === "rejected" && (
            <p className="bg-slate-100 p-4 rounded-xl mt-5">
              Request rejected. Student identity remains protected.
            </p>
          )}

        </div>
      ))}

    </section>
  );
}