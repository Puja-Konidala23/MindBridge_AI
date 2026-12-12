import {
  BrainCircuit,
  LayoutDashboard,
  LogOut,
  ShieldCheck
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import NotificationBell from "../components/NotificationBell";

export default function DashboardLayout({ title, children }) {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen flex bg-slate-50">

      <aside className="hidden md:flex w-64 bg-white border-r border-slate-200 flex-col p-6">

        <div className="flex items-center gap-3 text-indigo-600">
          <BrainCircuit size={32} />
          <h1 className="text-xl font-bold">MindBridge AI</h1>
        </div>

        <div className="mt-12 bg-indigo-50 text-indigo-700 rounded-xl p-4 flex gap-3">
          <LayoutDashboard size={20} />
          Dashboard
        </div>

        <div className="mt-auto text-sm text-slate-500 flex gap-2">
          <ShieldCheck size={20} />
          Privacy-first platform
        </div>
      </aside>

      <main className="flex-1 min-w-0">

        <header className="bg-white border-b border-slate-200 p-5 flex justify-between items-center gap-4">

          <h2 className="text-xl font-bold">{title}</h2>

          <div className="flex items-center gap-4">
            <span className="capitalize text-slate-500">
              {user?.role}
            </span>
          <NotificationBell />
            <button onClick={logout}
              className="flex gap-2 items-center text-red-600">
              <LogOut size={18} /> Logout
            </button>
          </div>
        </header>

        <div className="p-6 md:p-8">
          {children}
        </div>

      </main>
    </div>
  );
}