import { useEffect, useState } from "react";
import { UserPlus } from "lucide-react";
import api from "../../services/api";

export default function StaffManagement() {
  const [departments, setDepartments] = useState([]);
  const [staff, setStaff] = useState([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const load = async () => {
    try {
      const [a, b] = await Promise.all([
        api.get("/admin/departments"),
        api.get("/admin/counsellors")
      ]);

      setDepartments(a.data);
      setStaff(b.data);
    } catch {
      setMessage("Unable to load staff");
    }
  };

  useEffect(() => {
    load();
  }, []);

  const submit = async e => {
    e.preventDefault();

    const form = e.currentTarget;
    setBusy(true);

    try {
      await api.post(
        "/admin/counsellors",
        Object.fromEntries(new FormData(form))
      );

      setMessage("Counsellor created successfully");
      form.reset();
      await load();

    } catch (err) {
      setMessage(
        err.response?.data?.message || "Creation failed"
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="panel mt-8">

      <div className="flex items-center gap-3 mb-6">
        <UserPlus className="text-indigo-600" />
        <h2 className="text-2xl font-bold">
          Staff Management
        </h2>
      </div>

      {message && (
        <p className="bg-slate-100 p-3 rounded-xl mb-5">
          {message}
        </p>
      )}

      <form onSubmit={submit}>

        <label>Counsellor Email</label>
        <input name="email" type="email" required />

        <label>Password</label>
        <input name="password" type="password"
          minLength={12} maxLength={72} required />

        <label>Assign Department</label>

        <select name="departmentId" required>
          <option value="">Select department</option>

          {departments.map(d => (
            <option key={d._id} value={d._id}>
              {d.name}
            </option>
          ))}
        </select>

        <button disabled={busy} className="primary-btn">
          {busy ? "Creating..." : "Create Counsellor"}
        </button>

      </form>

      <h3 className="font-bold text-xl mt-8 mb-4">
        Registered Staff
      </h3>

      {staff.map(s => (
        <div key={s._id}
          className="border border-slate-200 p-4 rounded-xl mb-3">

          <p className="font-semibold">{s.email}</p>

          <p className="text-slate-500">
            {s.departmentId?.name}
          </p>

        </div>
      ))}

    </div>
  );
}