
import { useEffect, useState } from "react";
import {
  Clock,
  FileText,
  CheckCircle,
  Building2,
  BrainCircuit
} from "lucide-react";

import api from "../../services/api";

export default function MyComplaints({ refresh }) {
  const [complaints, setComplaints] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);

    api.get("/complaints/my")
      .then(res => {
        setComplaints(res.data);
        setError("");
      })
      .catch(() => setError("Unable to load complaints"))
      .finally(() => setLoading(false));

  }, [refresh]);

  const colors = {
    submitted: "bg-blue-100 text-blue-700",
    assigned: "bg-purple-100 text-purple-700",
    "in-progress": "bg-amber-100 text-amber-700",
    resolved: "bg-green-100 text-green-700",
    escalated: "bg-red-100 text-red-700"
  };

  return (
    <div className="panel">

      <h2 className="text-2xl font-bold mb-6">
        My Complaints
      </h2>

      {error && (
        <p className="error">{error}</p>
      )}

      {loading && (
        <p className="text-slate-500">Loading...</p>
      )}

      {!loading && complaints.length === 0 && !error && (
        <div className="text-center py-12 text-slate-400">
          <FileText size={48} className="mx-auto mb-4" />
          No complaints submitted yet.
        </div>
      )}

      {!loading && complaints.map(c => (
        <div
          key={c._id}
          className="border border-slate-200 rounded-2xl p-5 mb-5 bg-white"
        >

          {/* Complaint Header */}
          <div className="flex justify-between items-center gap-3">

            <span className="text-xs text-slate-500">
              {c.complaintId}
            </span>

            <span
              className={`px-3 py-1 rounded-full text-xs font-bold ${
                colors[c.status] || "bg-slate-100 text-slate-600"
              }`}
            >
              {c.status}
            </span>

          </div>

          {/* Complaint Details */}
          <h3 className="text-lg font-bold mt-3">
            {c.title}
          </h3>

          <p className="text-slate-500 mt-2 whitespace-pre-wrap">
            {c.description}
          </p>

          {/* Complaint Metadata */}
          <div className="flex flex-wrap gap-3 mt-4 text-sm">

            <span className="bg-indigo-50 text-indigo-600 px-3 py-1 rounded-lg">
              {c.aiStatus === "pending"
                ? "Awaiting AI analysis"
                : c.category || "Uncategorized"}
            </span>

            <span className="flex items-center gap-2 text-slate-500">
              <Clock size={15} />
              {new Date(c.createdAt).toLocaleDateString()}
            </span>

          </div>

          {/* AI Complaint Routing */}
          <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-5 mt-4">

            <h3 className="font-bold text-indigo-800 flex items-center gap-2">
              <BrainCircuit size={22} />
              AI Complaint Routing
            </h3>

            {/* Assigned Department */}
            <div className="bg-white rounded-xl p-4 mt-4 flex items-center gap-4">

              <div className="bg-indigo-100 p-3 rounded-xl">
                <Building2 className="text-indigo-600" size={26} />
              </div>

              <div>
                <p className="text-xs text-slate-500">
                  Current Assigned Department
                </p>

                <p className="text-lg font-bold text-indigo-700">
                  {c.departmentId?.name || "Awaiting assignment"}
                </p>
              </div>

            </div>

            {/* AI Category and Priority */}
            <div className="grid grid-cols-2 gap-3 mt-3">

              <div className="bg-white rounded-xl p-4">
                <p className="text-xs text-slate-500">
                  AI Category
                </p>

                <p className="font-semibold mt-1">
                  {c.aiStatus === "completed"
                    ? c.category || "Uncategorized"
                    : "Analyzing..."}
                </p>
              </div>

              <div className="bg-white rounded-xl p-4">
                <p className="text-xs text-slate-500">
                  Priority Level
                </p>

                <p className="font-semibold capitalize mt-1">
                  {c.aiStatus === "completed"
                    ? c.urgency || "Not assigned"
                    : "Pending"}
                </p>
              </div>

            </div>

            {/* Complaint Status */}
            <div className="bg-white rounded-xl p-4 mt-3 flex gap-3 items-center">

              <Clock size={20} className="text-indigo-600" />

              <div>
                <p className="text-xs text-slate-500">
                  Complaint Status
                </p>

                <p className="font-semibold capitalize">
                  {c.status}
                </p>
              </div>

            </div>

            {/* Confidentiality Notice */}
            <p className="text-xs text-indigo-700 mt-4">
              Your identity remains confidential during routine complaint handling.
            </p>

          </div>

          {/* Anonymous Identity Status */}
          <div className="mt-5 flex items-center gap-2 text-green-600 text-sm">
            <CheckCircle size={17} />
            Anonymous to departments
          </div>

        </div>
      ))}

    </div>
  );
}
