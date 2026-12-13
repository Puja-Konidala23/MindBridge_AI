import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { X, AlertTriangle } from "lucide-react";
import api from "../../services/api";

export default function ComplaintReferenceViewer() {
  const [params, setParams] = useSearchParams();
  const reference = params.get("reference");

  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!reference) return;

    let active = true;

    setData(null);
    setError("");
    setLoading(true);

    api.get(
      `/admin/complaint-reference/${encodeURIComponent(reference)}`
    )
      .then(res => {
        if (active) setData(res.data);
      })
      .catch(err => {
        if (active) {
          setError(
            err.response?.data?.message ||
            "Unable to open complaint"
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reference]);

  const close = () => {
    setParams(previous => {
      const next = new URLSearchParams(previous);
      next.delete("reference");
      return next;
    }, { replace: true });
  };

  if (!reference) return null;

  const group = data?.group;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-[100]">

      <div className="bg-white rounded-3xl p-6 w-full max-w-3xl max-h-[90vh] overflow-y-auto">

        <div className="flex justify-between items-center mb-5">
          <h2 className="text-2xl font-bold">
            Complaint Intelligence Report
          </h2>

          <button onClick={close} aria-label="Close">
            <X size={24} />
          </button>
        </div>

        <p className="text-indigo-600 font-semibold mb-4">
          Reference: {reference}
        </p>

        {loading && <p>Loading complaint...</p>}

        {error && (
          <p className="text-red-600">{error}</p>
        )}

        {group && (
          <div className="bg-slate-50 rounded-2xl p-5 mb-5">

            {group.status === "escalated" && (
              <div className="flex gap-2 bg-red-100 text-red-700 p-3 rounded-xl mb-4">
                <AlertTriangle />
                Immediate administrative review required
              </div>
            )}

            <h3 className="text-xl font-bold">
              {group.title}
            </h3>

            <p className="my-3">{group.summary}</p>

            <div className="grid sm:grid-cols-2 gap-3 text-sm">

              <p>
                <b>Department:</b>{" "}
                {group.departmentId?.name || "Unassigned"}
              </p>

              <p><b>Status:</b> {group.status}</p>

              <p><b>Urgency:</b> {group.urgency}</p>

              <p>
                <b>Priority:</b> {group.priorityScore}/100
              </p>

              <p>
                <b>Affected Students:</b> {group.affectedStudents}
              </p>

              <p>
                <b>Deadline:</b>{" "}
                {group.deadline
                  ? new Date(group.deadline).toLocaleString()
                  : "Not assigned"}
              </p>

            </div>

            <p className="mt-4 text-red-600">
              {group.escalationReason}
            </p>

          </div>
        )}

        {data?.complaints?.map(c => (
          <div
            key={c._id}
            className="border rounded-xl p-4 mb-3"
          >
            <p className="text-xs text-indigo-600">
              {c.complaintId}
            </p>

            <h3 className="font-bold mt-2">{c.title}</h3>

            <p className="my-2">{c.description}</p>

            <p className="text-sm text-slate-500">
              Category: {c.category} | Status: {c.status}
            </p>
          </div>
        ))}

        <p className="bg-green-50 text-green-700 p-3 rounded-xl mt-4">
          Student identities remain protected.
        </p>

      </div>
    </div>
  );
}