import { useState } from "react";

import {
  BrainCircuit,
  ShieldCheck,
  PlusCircle,
  ClipboardList
} from "lucide-react";

import DashboardLayout from "../../layouts/DashboardLayout";
import SubmitComplaint from "./SubmitComplaint";
import MyComplaints from "./MyComplaints";


export default function StudentDashboard() {
  const [tab, setTab] = useState("submit");
  const [refresh, setRefresh] = useState(0);

  return (
    
    <DashboardLayout title="Student Dashboard">

      <div className="bg-gradient-to-r from-indigo-600 to-violet-600 rounded-3xl p-8 text-white">

        <BrainCircuit size={45} />

        <h1 className="text-3xl font-bold mt-5">
          Your Voice. Your Privacy.
        </h1>

        <p className="mt-3 text-indigo-100">
          Raise concerns, track progress and access campus support.
        </p>

        <div className="flex items-center gap-2 mt-5">
          <ShieldCheck size={20} />
          Identity Protected
        </div>

      </div>

      <div className="flex flex-wrap gap-4 my-7">

        <button
          onClick={() => setTab("submit")}
          className={`flex gap-2 items-center px-5 py-3 rounded-xl font-semibold ${
            tab === "submit"
              ? "bg-indigo-600 text-white"
              : "bg-white text-slate-600"
          }`}
        >
          <PlusCircle size={20} />
          Submit Complaint
        </button>

        <button
          onClick={() => setTab("track")}
          className={`flex gap-2 items-center px-5 py-3 rounded-xl font-semibold ${
            tab === "track"
              ? "bg-indigo-600 text-white"
              : "bg-white text-slate-600"
          }`}
        >
          <ClipboardList size={20} />
          Track Complaints
        </button>

      </div>

      {tab === "submit" ? (
        <SubmitComplaint onSuccess={() => {
          setRefresh(r => r + 1);
          setTab("track");
        }} />
      ) : (
        <MyComplaints refresh={refresh} />
      )}
      
    </DashboardLayout>
  );
}