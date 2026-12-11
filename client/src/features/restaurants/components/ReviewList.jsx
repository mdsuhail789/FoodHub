import { MessageSquare, Star } from "lucide-react";
import { Card } from "../../../components/ui/Card";
import { EmptyState } from "../../../components/ui/EmptyState";
import { Pagination } from "../../../components/ui/Pagination";
import { formatDateTime } from "../../../utils/formatDate";

export function ReviewList({ reviews, total, page, totalPages, onPageChange }) {
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-900">Customer Reviews ({total})</h2>
      </div>

      {reviews.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No reviews yet"
          description="Be the first customer to review a delivered order from this restaurant."
        />
      ) : (
        <>
          <div className="space-y-3">
            {reviews.map((review) => (
              <Card key={review._id} className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-900">
                      {review.customer?.name || "Customer"}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2 py-0.5 text-xs font-bold text-white">
                      {review.rating}
                      <Star className="h-3 w-3 fill-current" />
                    </span>
                  </div>
                  <span className="text-xs text-slate-400">
                    {formatDateTime(review.createdAt)}
                  </span>
                </div>
                {review.comment && (
                  <p className="mt-2 text-sm text-slate-600">{review.comment}</p>
                )}
              </Card>
            ))}
          </div>
          <Pagination page={page} totalPages={totalPages} onPageChange={onPageChange} />
        </>
      )}
    </section>
  );
}
