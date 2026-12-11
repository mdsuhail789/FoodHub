import { Star } from "lucide-react";
import { Card } from "../../../components/ui/Card";
import { formatShortDate } from "../../../utils/formatDate";
import { AnalyticsStateCard } from "./AnalyticsStateCard";

export function RatingsSummaryCard({ result }) {
  return (
    <AnalyticsStateCard
      title="Ratings Summary"
      endpoint="GET /api/analytics/restaurants/:id/ratings"
      result={result}
    >
      {(data) => {
        const stars = data.stars || {};
        const total = data.totalReviews || 0;
        return (
          <Card className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">Ratings Summary</h3>
                <p className="text-xs text-slate-500">{total} total reviews</p>
              </div>
              <div className="flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-sm font-extrabold text-white">
                {data.averageRating ?? 0}
                <Star className="h-4 w-4 fill-current" />
              </div>
            </div>

            <div className="mt-4 space-y-1.5">
              {[5, 4, 3, 2, 1].map((star) => {
                const count = stars[String(star)] || 0;
                const pct = total > 0 ? Math.round((count / total) * 100) : 0;
                return (
                  <div key={star} className="flex items-center gap-2 text-xs">
                    <span className="w-8 font-semibold text-slate-600">{star}★</span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-amber-400"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="w-10 text-right text-slate-500">{count}</span>
                  </div>
                );
              })}
            </div>

            {(data.latestReviews || []).length > 0 && (
              <div className="mt-4 space-y-2 border-t border-slate-100 pt-3">
                <p className="text-xs font-semibold uppercase text-slate-400">Latest Reviews</p>
                {data.latestReviews.slice(0, 3).map((r, i) => (
                  <div key={i} className="rounded-xl bg-orange-50/50 p-2.5 text-xs">
                    <div className="flex justify-between font-semibold text-slate-800">
                      <span>
                        {r.customerName} · {r.rating}★
                      </span>
                      <span className="text-slate-400">{formatShortDate(r.createdAt)}</span>
                    </div>
                    {r.comment && <p className="mt-1 text-slate-600">{r.comment}</p>}
                  </div>
                ))}
              </div>
            )}
          </Card>
        );
      }}
    </AnalyticsStateCard>
  );
}
