import { LineChartCard } from "../../../components/charts/LineChartCard";
import { formatCurrency } from "../../../utils/formatCurrency";
import { AnalyticsStateCard } from "./AnalyticsStateCard";

export function RevenueChart({ result }) {
  return (
    <AnalyticsStateCard
      title="Daily Revenue"
      endpoint="GET /api/analytics/restaurants/:id/revenue"
      result={result}
    >
      {(data) => (
        <LineChartCard
          title={`Daily Revenue (${formatCurrency(data.totalRevenue || 0)})`}
          subtitle={`${data.from || ""} to ${data.to || ""}${
            data.totalOrders !== null && data.totalOrders !== undefined
              ? ` · ${data.totalOrders} delivered orders`
              : ""
          }`}
          data={data.days || []}
          xKey="date"
          yKey="revenue"
          formatter={(value) => [formatCurrency(value), "Revenue"]}
        />
      )}
    </AnalyticsStateCard>
  );
}
