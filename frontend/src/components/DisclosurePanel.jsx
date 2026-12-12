import { useEffect, useState } from "react";
import {
  ShieldCheck,
  LockKeyhole,
  Mail,
  UserRound,
  Eye,
  EyeOff
} from "lucide-react";

import api from "../services/api";

export default function DisclosurePanel({ role }) {
  const [items, setItems] = useState([]);
  const [identities, setIdentities] = useState({});
  const [error, setError] = useState("");
  const [now, setNow] = useState(Date.now());

  const load = async () => {
    try {
      const res = await api.get("/disclosures/counsellor");
      setItems(res.data);
      setNow(Date.now());
    } catch {
      setIdentities({});
      setError("Unable to load identity requests");
    }
  };

  useEffect(() => {
    if (role !== "counsellor") return;

    load();
    const timer = setInterval(load, 3000);

    return () => clearInterval(timer);
  }, [role]);

  const reveal = async id => {
    try {
      const res = await api.get(`/disclosures/identity/${id}`);

      setIdentities(old => ({
        ...old,
        [id]: res.data
      }));

      setError("");

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to retrieve identity"
      );
    }
  };

  const hide = id => {
    setIdentities(old => {
      const updated = { ...old };
      delete updated[id];
      return updated;
    });
  };

  if (role !== "counsellor") return null;

  return (
    <section className="panel mt-8">

      <h2 className="text-2xl font-bold flex gap-3 items-center">
        <ShieldCheck className="text-indigo-600" />
        Confidential Identity Access
      </h2>

      <p className="text-slate-500 my-4">
        View identity requests and administrator decisions.
      </p>

      {error && (
        <p className="bg-red-50 text-red-700 p-4 rounded-xl">
          {error}
        </p>
      )}

      {!items.length && (
        <p className="text-slate-400 py-6">
          No identity disclosure requests yet.
        </p>
      )}

      {items.map(item => {
        const approved =
          item.status === "approved" &&
          new Date(item.expiresAt).getTime() > now;

        const identity = identities[item._id];

        return (
          <div key={item._id}
            className="border border-slate-200 rounded-2xl p-6 mb-5">

            <div className="flex justify-between items-center">

              <h3 className="font-bold text-lg">
                {item.complaintId?.title || "Complaint"}
              </h3>

              <span className={`px-3 py-1 rounded-full text-sm ${
                approved
                  ? "bg-green-100 text-green-700"
                  : "bg-slate-100 text-slate-600"
              }`}>
                {approved ? "Access Granted" : item.status}
              </span>

            </div>

            <p className="text-sm text-slate-500 mt-2">
              {item.complaintId?.complaintId}
            </p>

            <p className="my-4">{item.reason}</p>

            {approved && !identity && (
              <button
                className="primary-btn flex items-center gap-2"
                onClick={() => reveal(item._id)}
              >
                <Eye size={18} />
                View Student Identity
              </button>
            )}

            {approved && identity && (
              <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-6 mt-4">

                <div className="flex justify-between items-center mb-5">

                  <h4 className="font-bold text-indigo-800 flex gap-2">
                    <LockKeyhole size={20} />
                    Authorized Student Details
                  </h4>

                  <button onClick={() => hide(item._id)}>
                    <EyeOff size={20} />
                  </button>

                </div>

                <div className="bg-white rounded-xl p-4 mb-3 flex items-center gap-4">

                  <UserRound className="text-indigo-600" />

                  <div>
                    <p className="text-xs text-slate-500">
                      Student Full Name
                    </p>

                    <p className="font-bold">
                      {identity.fullName}
                    </p>
                  </div>

                </div>

                <div className="bg-white rounded-xl p-4 flex items-center gap-4">

                  <Mail className="text-indigo-600" />

                  <div>
                    <p className="text-xs text-slate-500">
                      College Email Address
                    </p>

                    <p className="font-bold break-all">
                      {identity.collegeEmail}
                    </p>
                  </div>

                </div>

                <p className="text-xs text-indigo-700 mt-4">
                  Confidential information. Do not redistribute.
                </p>

              </div>
            )}

            {item.status === "pending" && (
              <p className="bg-amber-50 text-amber-700 rounded-xl p-4">
                Waiting for administrator approval.
              </p>
            )}

            {item.status === "rejected" && (
              <p className="bg-red-50 text-red-700 rounded-xl p-4">
                Identity disclosure request rejected.
              </p>
            )}

            {item.status === "approved" && !approved && (
              <p className="text-slate-500">
                Identity access has expired.
              </p>
            )}

          </div>
        );
      })}

    </section>
  );
}