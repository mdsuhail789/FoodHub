import { BarChartCard } from "../../../components/charts/BarChartCard";
import { AnalyticsStateCard } from "./AnalyticsStateCard";

export function PeakHoursChart({ result }) {
  return (
    <AnalyticsStateCard
      title="Peak Order Hours (IST)"
      endpoint="GET /api/analytics/restaurants/:id/peak-hours"
      result={result}
    >
      {(data) => {
        const rows = (data.hours || []).map((h) => ({
          ...h,
          label: `${String(h.hour).padStart(2, "0")}:00`,
        }));
        return (
          <BarChartCard
            title="Peak Hours (Asia/Kolkata)"
            subtitle={
              data.peakHour !== undefined
                ? `Busiest hour: ${String(data.peakHour).padStart(2, "0")}:00`
                : "Orders across 24 hours"
            }
            data={rows}
            xKey="label"
            yKey="orders"
            color="#3b82f6"
          />
        );
      }}
    </AnalyticsStateCard>
  );
}
