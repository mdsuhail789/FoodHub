import { useState } from "react";
import { Star } from "lucide-react";
import { getApiErrorMessage } from "../../../api/axios";
import { reviewApi } from "../../../api/review.api";
import { Button } from "../../../components/ui/Button";
import { ErrorAlert } from "../../../components/ui/ErrorAlert";
import { Modal } from "../../../components/ui/Modal";

export function ReviewModal({ order, onClose, onSuccess }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    if (!order) return;

    setSubmitting(true);
    setError("");
    try {
      await reviewApi.create({
        orderId: order._id,
        rating,
        comment: comment.trim(),
      });
      onSuccess(order._id);
      onClose();
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to submit review"));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal open={Boolean(order)} onClose={onClose} title="Rate Your Order">
      <form onSubmit={handleSubmit} className="space-y-4">
        <ErrorAlert message={error} />

        <p className="text-sm text-slate-600">
          How was your food from{" "}
          <span className="font-semibold text-slate-900">
            {order?.restaurant?.name || "this restaurant"}
          </span>
          ?
        </p>

        <div className="flex items-center gap-2">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              className={`rounded-xl p-2 cursor-pointer ${
                star <= rating ? "text-amber-500" : "text-slate-300"
              }`}
              aria-label={`Rate ${star} stars`}
            >
              <Star className="h-7 w-7 fill-current" />
            </button>
          ))}
          <span className="ml-2 text-sm font-bold text-slate-700">{rating} / 5</span>
        </div>

        <label className="block space-y-1.5">
          <span className="block text-sm font-medium text-slate-700">Comment (optional)</span>
          <textarea
            rows={3}
            placeholder="Share what you liked..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="w-full rounded-xl border border-slate-200 p-3 text-sm focus:border-[#F97316] focus:outline-none focus:ring-2 focus:ring-[#F97316]/20"
          />
        </label>

        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting ? "Submitting..." : "Submit Review"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
