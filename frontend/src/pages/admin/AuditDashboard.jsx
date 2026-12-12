import { useEffect, useState } from "react";
import api from "../../services/api";

export default function AuditDashboard() {
  const [logs, setLogs] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/admin/audit-logs")
      .then(res => setLogs(res.data))
      .catch(() => setError("Unable to load audit logs"));
  }, []);

  return (
    <div className="panel mt-8">

      <h2 className="text-2xl font-bold mb-6">
        Security Audit Trail
      </h2>

      {error && <p className="error">{error}</p>}

      <div className="overflow-x-auto">

        <table className="w-full text-sm text-left">

          <thead className="bg-slate-100">
            <tr>
              {["Action", "Role", "Resource", "Time"].map(h => (
                <th key={h} className="p-4">{h}</th>
              ))}
            </tr>
          </thead>

          <tbody>
            {logs.map(log => (
              <tr key={log._id} className="border-b border-slate-200">

                <td className="p-4 font-semibold">
                  {log.action}
                </td>

                <td className="p-4">
                  {log.actorId?.role}
                </td>

                <td className="p-4">
                  {log.resourceId}
                </td>

                <td className="p-4">
                  {new Date(log.createdAt).toLocaleString()}
                </td>

              </tr>
            ))}
          </tbody>

        </table>

      </div>
    </div>
  );
}