
import { useEffect, useState } from "react";
import { Users, ShieldCheck } from "lucide-react";

import DashboardLayout from "../../layouts/DashboardLayout";
import api from "../../services/api";

import ModerationQueue from "./ModerationQueue";
import StaffManagement from "./StaffManagement";
import DisclosurePanel from "../../components/DisclosurePanel";
import AuditDashboard from "./AuditDashboard";
import MessageModeration from "./MessageModeration";
import IdentityApproval from "./IdentityApproval";
import ComplaintReferenceViewer from "./ComplaintReferenceViewer";
export default function AdminDashboard() {
  const [students, setStudents] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const res = await api.get("/admin/students/pending");
      setStudents(res.data);
      setError("");
    } catch {
      setError("Unable to load students");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const verify = async (id, status) => {
    if (!window.confirm(`${status} this student?`)) return;

    try {
      await api.patch(`/admin/students/${id}/verify`, { status });
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Verification failed");
    }
  };

  const viewId = async (id) => {
    try {
      const res = await api.get(
        `/admin/students/${id}/college-id`,
        { responseType: "blob" }
      );

      const url = URL.createObjectURL(res.data);
      const link = document.createElement("a");

      link.href = url;
      link.download = "college-id";
      link.click();

      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setError("Unable to download college ID");
    }
  };

  return (
    <DashboardLayout title="Admin Dashboard">
      <ComplaintReferenceViewer />
      <div className="space-y-10">

        {/* HEADER */}
        <section>
          <h1 className="text-3xl font-bold text-slate-800">
            Administration Overview
          </h1>
          <p className="text-slate-500 mt-2">
            Manage student verification, staff, moderation and platform security.
          </p>
        </section>

        {/* STATISTICS */}
        <section className="grid sm:grid-cols-2 gap-5">
          <div className="panel">
            <Users className="text-indigo-600" size={26} />
            <p className="text-slate-500 mt-4">Pending Verification</p>
            <h2 className="text-3xl font-bold mt-2">
              {students.length}
            </h2>
          </div>

          <div className="panel">
            <ShieldCheck className="text-green-600" size={26} />
            <p className="text-slate-500 mt-4">Identity Access</p>
            <h2 className="text-lg font-bold mt-2">
              Restricted to Admin
            </h2>
          </div>
        </section>

        {/* STUDENT VERIFICATION */}
        <section className="panel">
          <h2 className="text-xl font-bold text-slate-800 mb-5">
            Student Verification
          </h2>

          {error && <p className="error mb-4">{error}</p>}

          {loading ? (
            <p className="text-slate-500">Loading students...</p>
          ) : students.length === 0 ? (
            <p className="text-slate-500">No pending verification requests.</p>
          ) : (
            <div className="space-y-3">
              {students.map((student) => (
                <div
                  key={student._id}
                  className="flex flex-col md:flex-row md:items-center
                  justify-between gap-4 border border-slate-200
                  rounded-xl p-4"
                >
                  <div>
                    <h3 className="font-semibold text-slate-800">
                      {student.fullName}
                    </h3>
                    <p className="text-sm text-slate-500">
                      {student.collegeEmail}
                    </p>
                    <p className="text-sm text-slate-500">
                      {student.department} · Year {student.yearOfStudy}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => viewId(student._id)}
                      className="primary-btn"
                    >
                      View ID
                    </button>

                    <button
                      onClick={() => verify(student.userId, "approved")}
                      className="bg-green-600 text-white px-4 py-2 rounded-lg
                      hover:bg-green-700"
                    >
                      Approve
                    </button>

                    <button
                      onClick={() => verify(student.userId, "rejected")}
                      className="bg-red-600 text-white px-4 py-2 rounded-lg
                      hover:bg-red-700"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* STAFF MANAGEMENT */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-slate-800">
            Staff Management
          </h2>
          <StaffManagement />
        </section>

        {/* AI MODERATION */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-slate-800">
            AI Moderation
          </h2>
          <ModerationQueue />
          <MessageModeration />
        </section>

        {/* DISCLOSURE MANAGEMENT */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-slate-800">
            Identity & Disclosure Management
          </h2>
          <IdentityApproval />
        </section>

        {/* AUDIT */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-slate-800">
            Security & Audit
          </h2>
          <AuditDashboard />
        </section>

      </div>
    </DashboardLayout>
  );
}
