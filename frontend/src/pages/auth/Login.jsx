import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BrainCircuit, ShieldCheck } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const submit = async e => {
    e.preventDefault();
    setError("");
    setBusy(true);

    try {
      const user = await login({ email, password });

      navigate(`/${user.role}`, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-slate-50">

      <div className="hidden lg:flex flex-col justify-center p-16 bg-indigo-600 text-white">
        <BrainCircuit size={64} />
        <h1 className="text-5xl font-bold mt-8">MindBridge AI</h1>

        <p className="text-2xl mt-5">
          Your voice. Your privacy. Our priority.
        </p>

        <p className="mt-5 text-indigo-100">
          Intelligent student support and secure complaint resolution.
        </p>

        <div className="flex gap-3 mt-10 items-center">
          <ShieldCheck />
          Privacy-first student support
        </div>
      </div>

      <div className="flex items-center justify-center p-6">
        <form onSubmit={submit}
          className="bg-white p-10 rounded-3xl shadow-xl w-full max-w-md">

          <BrainCircuit className="text-indigo-600" size={42} />

          <h2 className="text-3xl font-bold mt-5">Welcome back</h2>
          <p className="text-slate-500 mt-2 mb-8">
            Sign in to MindBridge AI
          </p>

          {error && <p className="error">{error}</p>}

          <label>Email address</label>
          <input type="email" required
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="Enter your email" />

          <label>Password</label>
          <input type="password" required
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="Enter password" />

          <button className="primary-btn w-full" disabled={busy}>
            {busy ? "Signing in..." : "Sign In"}
          </button>

          <p className="text-center mt-6 text-sm">
            New student?{" "}
            <Link to="/register" className="text-indigo-600 font-bold">
              Register
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}