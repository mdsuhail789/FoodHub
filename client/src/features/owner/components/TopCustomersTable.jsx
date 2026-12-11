import { Card } from "../../../components/ui/Card";
import { formatCurrency } from "../../../utils/formatCurrency";
import { AnalyticsStateCard } from "./AnalyticsStateCard";

export function TopCustomersTable({ result }) {
  return (
    <AnalyticsStateCard
      title="Top Customers"
      endpoint="GET /api/analytics/restaurants/:id/top-customers"
      result={result}
    >
      {(data) => {
        const customers = data.customers || [];
        return (
          <Card className="p-5">
            <h3 className="text-base font-bold text-slate-900">Top Customers</h3>
            <p className="mb-4 text-xs text-slate-500">Highest spending customers (delivered)</p>

            {customers.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-500">No delivered orders yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 text-xs uppercase text-slate-400">
                    <tr>
                      <th className="py-2">Customer</th>
                      <th className="py-2 text-right">Orders</th>
                      <th className="py-2 text-right">Total Spent</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {customers.map((c, idx) => (
                      <tr key={c.customerId || idx}>
                        <td className="py-2.5">
                          <p className="font-semibold text-slate-900">{c.name}</p>
                          <p className="text-xs text-slate-500">{c.email}</p>
                        </td>
                        <td className="py-2.5 text-right text-slate-700">{c.orders}</td>
                        <td className="py-2.5 text-right font-bold text-slate-900">
                          {formatCurrency(c.totalSpent)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        );
      }}
    </AnalyticsStateCard>
  );
}
