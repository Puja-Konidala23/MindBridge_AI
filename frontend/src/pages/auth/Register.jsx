import { useState } from "react";
import { Link } from "react-router-dom";
import { BrainCircuit, ShieldCheck } from "lucide-react";
import api from "../../services/api";

export default function Register() {
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async e => {
    e.preventDefault();
    setError("");
    setBusy(true);

    try {
      const data = new FormData(e.currentTarget);
      await api.post("/auth/register", data);
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setBusy(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="bg-white rounded-3xl shadow-lg p-10 max-w-md text-center">
          <ShieldCheck size={60} className="text-green-600 mx-auto" />
          <h1 className="text-2xl font-bold mt-5">
            Registration successful
          </h1>
          <p className="text-slate-500 mt-4 mb-6">
            Your account is awaiting admin verification.
          </p>
          <Link to="/login" className="text-indigo-600 font-bold">
            Return to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6">

      <form onSubmit={submit}
        className="bg-white rounded-3xl shadow-xl p-8 w-full max-w-xl">

        <BrainCircuit size={42} className="text-indigo-600" />

        <h1 className="text-3xl font-bold mt-4">
          Student Registration
        </h1>

        <p className="text-slate-500 mb-6 mt-2">
          Create your secure student account.
        </p>

        {error && <p className="error">{error}</p>}

        <label>Full Name</label>
        <input name="fullName" required minLength={3} />

        <label>College Email</label>
        <input name="email" type="email" required />

        <label>Department</label>
        <select name="department" required>
          <option value="">Select department</option>
          {["CSE", "IT", "ECE", "EEE", "Mechanical", "Civil", "Other"]
            .map(d => <option key={d}>{d}</option>)}
        </select>

        <label>Year of Study</label>
        <select name="yearOfStudy" required>
          <option value="">Select year</option>
          {[1, 2, 3, 4].map(y =>
            <option key={y} value={y}>Year {y}</option>
          )}
        </select>

        <label>Password</label>
        <input name="password" type="password"
          minLength={8} maxLength={72} required />

        <label>College ID Card</label>
        <input name="collegeId" type="file"
          accept=".jpg,.jpeg,.png,.pdf" required />

        <div className="bg-green-50 text-green-700 p-4 rounded-xl text-sm mb-5">
          Your identity documents are restricted to authorized administrators.
        </div>

        <button className="primary-btn w-full" disabled={busy}>
          {busy ? "Registering..." : "Create Account"}
        </button>

        <p className="text-center mt-5">
          Already registered?{" "}
          <Link to="/login" className="text-indigo-600 font-bold">
            Login
          </Link>
        </p>
      </form>
    </div>
  );
}