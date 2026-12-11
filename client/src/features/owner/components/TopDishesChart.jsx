import { BarChartCard } from "../../../components/charts/BarChartCard";
import { formatCurrency } from "../../../utils/formatCurrency";
import { AnalyticsStateCard } from "./AnalyticsStateCard";

export function TopDishesChart({ result }) {
  return (
    <AnalyticsStateCard
      title="Top Dishes"
      endpoint="GET /api/analytics/restaurants/:id/top-dishes"
      result={result}
    >
      {(data) => (
        <BarChartCard
          title="Top Selling Dishes"
          subtitle="Ranked by revenue (delivered orders)"
          data={data.dishes || []}
          xKey="name"
          yKey="revenue"
          color="#F97316"
          formatter={(value) => [formatCurrency(value), "Revenue"]}
        />
      )}
    </AnalyticsStateCard>
  );
}
