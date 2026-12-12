import {
  ShieldAlert,
  ShieldCheck,
  BrainCircuit
} from "lucide-react";

export default function AbuseIntelligence({ complaint }) {

  const flagged = complaint.misuseSuspected;

  return (
    <div className={`rounded-2xl border p-5 mt-4 ${
      flagged
        ? "bg-red-50 border-red-200"
        : "bg-indigo-50 border-indigo-200"
    }`}>

      <h3 className="font-bold flex gap-2 items-center">

        <BrainCircuit size={22} />

        AI Safety Intelligence

      </h3>

      <div className="bg-white rounded-xl p-4 mt-4">

        <div className={`flex gap-2 items-center font-semibold ${
          flagged ? "text-red-700" : "text-indigo-700"
        }`}>

          {flagged
            ? <ShieldAlert size={22} />
            : <ShieldCheck size={22} />
          }

          {complaint.abuseType || "Analysis unavailable"}

        </div>

        <p className="text-sm text-slate-600 mt-3">
          {complaint.abuseExplanation}
        </p>

      </div>

      <div className="grid grid-cols-2 gap-3 mt-4">

        <div className="bg-white rounded-xl p-3">

          <p className="text-xs text-slate-500">
            AI Engine
          </p>

          <p className="font-semibold text-sm mt-1">
            {complaint.aiEngine || "NLP"}
          </p>

        </div>

        <div className="bg-white rounded-xl p-3">

          <p className="text-xs text-slate-500">
            Human Review
          </p>

          <p className="font-semibold text-sm mt-1">
            {complaint.humanReviewRecommended
              ? "Recommended"
              : "Routine review"}
          </p>

        </div>

      </div>

      {complaint.aiUncertain && (
        <p className="bg-amber-100 text-amber-800 rounded-xl p-3 mt-4 text-sm">
          AI classification is uncertain.
          Verify department assignment.
        </p>
      )}

      {flagged && (
        <p className="bg-red-100 text-red-800 rounded-xl p-3 mt-4 text-sm">
          Possible platform misuse detected.
          Verify the context before requesting identity access.
        </p>
      )}

      <p className="text-xs text-slate-500 mt-4">
        AI findings are advisory and do not establish misconduct.
      </p>

    </div>
  );
}