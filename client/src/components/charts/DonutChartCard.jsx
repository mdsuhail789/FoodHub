import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { Card } from "../ui/Card";

// Status palette: green=success, red=error, blue=placed, yellow=pending
const DEFAULT_COLORS = ["#10b981", "#ef4444", "#3b82f6", "#f59e0b"];

export function DonutChartCard({ title, subtitle, data, nameKey = "name", valueKey = "value", colors = DEFAULT_COLORS }) {
  return (
    <Card className="p-5">
      <div className="mb-4">
        <h3 className="text-base font-bold text-slate-900">{title}</h3>
        {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
      </div>
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey={valueKey}
              nameKey={nameKey}
              innerRadius={52}
              outerRadius={84}
              paddingAngle={3}
            >
              {data.map((_, index) => (
                <Cell key={index} fill={colors[index % colors.length]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
