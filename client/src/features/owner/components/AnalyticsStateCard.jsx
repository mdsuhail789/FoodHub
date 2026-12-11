import { AlertCircle, Wrench } from "lucide-react";
import { Card } from "../../../components/ui/Card";

export function AnalyticsStateCard({ title, endpoint, result, children }) {
  if (!result || result.status === "idle") return null;

  if (result.status === "not_implemented") {
    return (
      <Card className="flex flex-col justify-between p-5">
        <div>
          <h3 className="text-base font-bold text-slate-900">{title}</h3>
          <p className="mt-1 font-mono text-xs text-slate-400">{endpoint}</p>
        </div>
        <div className="my-8 flex flex-col items-center justify-center rounded-2xl border border-dashed border-amber-300 bg-amber-50/70 px-4 py-6 text-center">
          <Wrench className="mb-2 h-5 w-5 text-amber-600" />
          <p className="text-sm font-semibold text-amber-900">Backend returns 501 (Stub)</p>
          <p className="mt-1 text-xs text-amber-700">
            Implement this aggregation pipeline in analytics.controller.js to unlock this chart.
          </p>
        </div>
      </Card>
    );
  }

  if (result.status === "error") {
    return (
      <Card className="p-5">
        <h3 className="text-base font-bold text-slate-900">{title}</h3>
        <div className="mt-4 flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
          <span>{result.message || "Failed to load metric"}</span>
        </div>
      </Card>
    );
  }

  return children(result.data);
}
