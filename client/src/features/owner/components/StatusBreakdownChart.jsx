import { DonutChartCard } from "../../../components/charts/DonutChartCard";
import { formatStatusLabel } from "../../../utils/orderStatus";
import { AnalyticsStateCard } from "./AnalyticsStateCard";

export function StatusBreakdownChart({ result }) {
  return (
    <AnalyticsStateCard
      title="Order Status Breakdown"
      endpoint="GET /api/analytics/restaurants/:id/status-breakdown"
      result={result}
    >
      {(data) => {
        const chartData = (data.statuses || []).map((s) => ({
          name: `${formatStatusLabel(s.status)} (${s.percentage}%)`,
          value: s.count,
        }));
        return (
          <DonutChartCard
            title="Order Status Breakdown"
            subtitle={`Total orders: ${(data.total || 0).toLocaleString("en-IN")}`}
            data={chartData}
          />
        );
      }}
    </AnalyticsStateCard>
  );
}
