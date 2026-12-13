import { useSearchParams } from "react-router-dom";

import { useEffect, useState } from "react";

import {
  Users,
  AlertTriangle,
  CheckCircle,
  ClipboardList,
  ShieldCheck,
  Clock,
  X
} from "lucide-react";

import DashboardLayout from "../../layouts/DashboardLayout";
import api from "../../services/api";
import DisclosurePanel from "../../components/DisclosurePanel";
import ComplaintChat from "../../components/ComplaintChat";
import TransferComplaint from "../../components/TransferComplaint";
import IdentityRequestCard from "../../components/IdentityRequestCard";
import AbuseIntelligence from "../../components/AbuseIntelligence";

export default function DepartmentDashboard() {
  const [searchParams, setSearchParams] = useSearchParams();
  const reference = searchParams.get("reference");
  const [groups, setGroups] = useState([]);
  const [selected, setSelected] = useState(null);
  const [details, setDetails] = useState(null);
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // Load complaint groups
  const load = async () => {
    try {
      const res = await api.get("/department/groups");
      setGroups(res.data);
      setError("");
    } catch {
      setError("Unable to load complaints");
    }
  };

  useEffect(() => {
    load();
  }, []);

  // Open complaint group
  const openGroup = async (group) => {
    try {
      setSelected(group);
      setDetails(null);
      setError("");

      const res = await api.get(
        `/department/groups/${group._id}`
      );

      setDetails(res.data);
    } catch {
      setError("Unable to open complaint");
    }
  };

  useEffect(() => {
  if (!reference) return;

  let active = true;

  const openReferencedComplaint = async () => {
    try {
      const res = await api.get("/department/groups");

      if (!active) return;

      setGroups(res.data);

      const matchedGroup = res.data.find(
        g => g.groupId === reference ||
             g._id === reference
      );

      if (matchedGroup) {
        setFilter("all");
        openGroup(matchedGroup);
      } else {
        setError("Complaint unavailable or transferred.");
      }
    } catch {
      if (active) {
        setError("Unable to retrieve complaint.");
      }
    } finally {
      if (active) {
        setSearchParams(previous => {
          const params = new URLSearchParams(previous);
          params.delete("reference");
          return params;
        }, { replace: true });
      }
    }
  };

  openReferencedComplaint();

  return () => {
    active = false;
  };
}, [reference]);

  // Update complaint status
  const update = async (e) => {
    e.preventDefault();
    setBusy(true);

    try {
      const data = Object.fromEntries(
        new FormData(e.currentTarget)
      );

      await api.patch(
        `/department/groups/${selected._id}`,
        data
      );

      setSelected(null);
      setDetails(null);
      await load();
    } catch (err) {
      setError(
        err.response?.data?.message || "Update failed"
      );
    } finally {
      setBusy(false);
    }
  };

  // Filter complaints
  const visible = groups.filter(
    (g) =>
      filter === "all" ||
      g.status === filter ||
      g.urgency === filter
  );

  // Dashboard statistics
  const stats = [
    {
      label: "Total Groups",
      value: groups.length,
      icon: ClipboardList,
      color: "text-indigo-600"
    },
    {
      label: "Critical",
      value: groups.filter(
        (g) =>
          g.urgency === "critical" &&
          g.status !== "resolved"
      ).length,
      icon: AlertTriangle,
      color: "text-red-600"
    },
    {
      label: "In Progress",
      value: groups.filter(
        (g) => g.status === "in-progress"
      ).length,
      icon: Clock,
      color: "text-amber-600"
    },
    {
      label: "Resolved",
      value: groups.filter(
        (g) => g.status === "resolved"
      ).length,
      icon: CheckCircle,
      color: "text-green-600"
    }
  ];

  const urgencyColors = {
    critical: "bg-red-100 text-red-700",
    high: "bg-orange-100 text-orange-700",
    medium: "bg-amber-100 text-amber-700",
    low: "bg-green-100 text-green-700"
  };

  return (
    <DashboardLayout title="Department Dashboard">

      <h1 className="text-3xl font-bold">
        Complaint Intelligence Center
      </h1>

      <p className="text-slate-500 mt-2">
        Prioritize, investigate and resolve student concerns.
      </p>

      {error && (
        <p className="text-red-600 mt-5">{error}</p>
      )}

      {/* Statistics */}
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5 my-8">
        {stats.map((s) => {
          const Icon = s.icon;

          return (
            <div key={s.label} className="panel">
              <Icon className={s.color} size={28} />

              <p className="text-slate-500 mt-4">
                {s.label}
              </p>

              <h2 className="text-4xl font-bold mt-2">
                {s.value}
              </h2>
            </div>
          );
        })}
      </div>

      {/* Privacy Notice */}
      <div className="bg-green-50 text-green-700 p-4 rounded-xl flex gap-3 mb-6">
        <ShieldCheck />
        <p>
          Student identities are restricted from department access.
        </p>
      </div>

      {/* Complaint Groups */}
      <div className="panel">

        <h2 className="text-2xl font-bold mb-5">
          Assigned Complaint Groups
        </h2>

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="all">All Complaints</option>
          <option value="critical">Critical</option>
          <option value="high">High Priority</option>
          <option value="in-progress">In Progress</option>
          <option value="resolved">Resolved</option>
          <option value="escalated">Escalated</option>
        </select>

        {visible.length === 0 && (
          <p className="text-slate-500 py-8">
            No matching complaints.
          </p>
        )}

        {visible.map((g) => (
          <div
            key={g._id}
            className={`border rounded-2xl p-5 mb-4 ${g.status === "escalated" ? "border-red-500 bg-red-50" : "border-slate-200"}`}
          >
            <div className="flex justify-between flex-wrap gap-3">

              <span className="text-xs text-slate-500">
                {g.groupId}
              </span>

              <span
                className={`px-3 py-1 rounded-full text-sm font-bold ${
                  urgencyColors[g.urgency] ||
                  "bg-slate-100 text-slate-600"
                }`}
              >
                {(g.urgency || "low").toUpperCase()}
              </span>

            </div>

            <h3 className="text-xl font-bold mt-4">
              {g.title}
            </h3>

            <p className="text-slate-500 mt-2">
              {g.summary}
            </p>

            <div className="flex flex-wrap gap-4 my-5 text-sm">

              <span className="flex gap-2 items-center">
                <Users size={18} />
                {g.affectedStudents} affected students
              </span>

              <span>
                Priority: {g.priorityScore}/100
              </span>

              <span>
                Status: {g.status}
              </span>

            </div>

            <div className="w-full h-2 bg-slate-100 rounded-full mb-5">
              <div
                className="h-2 bg-indigo-600 rounded-full"
                style={{
                  width: `${Math.min(
                    100,
                    Math.max(0, Number(g.priorityScore) || 0)
                  )}%`
                }}
              />
            </div>

            <button
              onClick={() => openGroup(g)}
              className="primary-btn"
            >
              Review Complaint
            </button>

          </div>
        ))}
      </div>

      {/* Complaint Review Modal */}
      {selected && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-5 z-50">

          <div className="bg-white rounded-3xl p-7 w-full max-w-2xl max-h-[90vh] overflow-y-auto">

            <div className="flex justify-between items-center mb-5">

              <h2 className="text-2xl font-bold">
                Complaint Review
              </h2>

              <button
                onClick={() => {
                  setSelected(null);
                  setDetails(null);
                }}
                className="text-slate-500 hover:text-red-600"
              >
                <X size={24} />
              </button>

            </div>

            <p className="text-indigo-600 font-semibold mb-2">
  Reference: {selected.groupId}
</p>

{selected.status === "escalated" && (
  <div className="bg-red-100 text-red-700 rounded-xl p-3 mb-4">
    Response deadline exceeded. Immediate review required.
  </div>
)}

<h3 className="font-bold text-lg">
              {selected.title}
            </h3>

            <p className="text-slate-500 my-3">
              {selected.summary}
            </p>

            {!details && (
              <p className="text-slate-500 py-5">
                Loading complaint details...
              </p>
            )}

            {/* Individual Complaints */}
            {details?.complaints?.map((c) => (
              <div
                key={c._id}
                className="bg-slate-50 rounded-xl p-4 mb-3"
              >

                <p className="text-xs text-indigo-600">
                  {c.complaintId}
                </p>

                <h4 className="font-semibold mt-2">
                  {c.title}
                </h4>

                <p className="text-sm mt-2">
                  {c.description}
                </p>

                {/* Identity Request Card */}
                <AbuseIntelligence complaint={c} />

                <IdentityRequestCard complaint={c} />

                {/* Complaint Chat */}
                <ComplaintChat
                  complaintId={c._id}
                  role="counsellor"
                />

              </div>
            ))}

            {/* Transfer Complaint */}
            {selected.status !== "resolved" && (
              <TransferComplaint
                groupId={selected._id}
                onTransferred={() => {
                  setSelected(null);
                  setDetails(null);
                  load();
                }}
              />
            )}

            {/* Update Complaint */}
            {selected.status !== "resolved" && details && (
              <form
                onSubmit={update}
                className="mt-6 space-y-3"
              >

                <label className="block font-semibold">
                  Update Status
                </label>

                <select
                  name="status"
                  required
                  className="w-full"
                >
                  <option value="in-progress">
                    In Progress
                  </option>

                  <option value="resolved">
                    Resolved
                  </option>

                  <option value="escalated">
                    Escalate to Administration
                  </option>
                </select>

                <label className="block font-semibold">
                  Action Taken / Resolution Notes
                </label>

                <textarea
                  name="note"
                  rows={5}
                  minLength={5}
                  maxLength={2000}
                  required
                  className="w-full"
                  placeholder="Describe the action taken..."
                />

                <button
                  disabled={busy}
                  className="primary-btn w-full"
                >
                  {busy ? "Saving..." : "Update Complaint"}
                </button>

              </form>
            )}

          </div>
        </div>
      )}

      {/* Identity Disclosure Management */}
      <DisclosurePanel role="counsellor" />

    </DashboardLayout>
  );
}

