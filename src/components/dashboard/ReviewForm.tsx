"use client";

import { useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import { Loader2, Send } from "lucide-react";
import StarRating from "@/components/StarRating";
import { api, errorMessage, type Review } from "@/lib/bechedaw";
import { primaryButtonClass, textareaClass } from "@/components/form-styles";

export default function ReviewForm({
  orderId,
  orderNumber,
  listingTitle,
  onSubmitted,
}: {
  orderId: string;
  orderNumber?: string;
  listingTitle?: string;
  onSubmitted?: (review: Review) => void | Promise<void>;
}) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    if (rating < 1 || rating > 5) {
      setError("Choose a rating between 1 and 5 stars.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await api<{ success: boolean; message?: string; data: Review }>("/api/reviews", {
        method: "POST",
        body: JSON.stringify({ orderId, rating, comment: comment.trim() }),
      });
      toast.success(res.message || "Thank you for your review.");
      setComment("");
      setRating(5);
      await onSubmitted?.(res.data);
    } catch (err) {
      const message = errorMessage(err, "Could not submit your review.");
      setError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3" noValidate>
      <div>
        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          Rate your purchase
        </p>
        <div className="mt-1.5 flex items-center gap-3">
          <StarRating value={rating} onChange={setRating} size="lg" />
          <span className="text-sm font-medium text-muted-foreground">{rating}/5</span>
        </div>
      </div>
      <div>
        <label htmlFor={`review-comment-${orderId}`} className="sr-only">
          Your review
        </label>
        <textarea
          id={`review-comment-${orderId}`}
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          maxLength={1000}
          rows={3}
          placeholder={
            listingTitle
              ? `How was "${listingTitle}"? Was the item as described?`
              : "Share your experience with the item and the seller…"
          }
          className={textareaClass}
        />
      </div>
      {error && (
        <p role="alert" className="text-sm font-medium text-destructive">
          {error}
        </p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-muted-foreground">
          Reviewing order {orderNumber || "—"}
        </p>
        <button type="submit" disabled={submitting} className={primaryButtonClass}>
          {submitting ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <Send className="size-4" aria-hidden="true" />
          )}
          {submitting ? "Posting…" : "Post review"}
        </button>
      </div>
    </form>
  );
}
