"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";

// ============================================
// Review Submission Form ("Yorumunuz")
// ============================================

interface Props {
  productId: number;
}

const STAR_PATH =
  "M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z";

export default function ReviewForm({ productId }: Props) {
  const router = useRouter();
  const { user } = useAuth();

  const [name, setName] = useState("");
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");

  const [errors, setErrors] = useState<{
    name?: string;
    rating?: string;
    comment?: string;
  }>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Prefill the name from the logged-in user once auth loads (still editable).
  useEffect(() => {
    if (user?.name) setName((prev) => prev || user.name!);
  }, [user]);

  const validate = () => {
    const next: typeof errors = {};
    if (!user && !name.trim()) next.name = "Lütfen adınızı girin.";
    if (rating < 1) next.rating = "Lütfen bir puan seçin.";
    if (!comment.trim()) next.comment = "Yorum alanı boş bırakılamaz.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);
    setSuccess(false);
    if (!validate()) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          rating,
          title: title.trim(),
          comment: comment.trim(),
          name: name.trim(),
          userId: user ? Number(user.id) : null,
        }),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok || !data?.success) {
        throw new Error(
          data?.error || "Yorum gönderilemedi. Lütfen tekrar deneyin."
        );
      }

      // Reset the form and refresh so the new review appears immediately
      // (re-runs the server component that fetches reviews — no manual reload).
      setRating(0);
      setHoverRating(0);
      setTitle("");
      setComment("");
      if (!user) setName("");
      setErrors({});
      setSuccess(true);
      router.refresh();
    } catch (err: any) {
      console.error("Review submit error:", err);
      setServerError(err?.message || "Beklenmeyen bir hata oluştu.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-border-light bg-white/60 p-6 md:p-8"
      noValidate
    >
      <h3 className="font-display text-xl font-bold text-text mb-1">Yorumunuz</h3>
      <p className="text-sm text-text-muted mb-6">
        Bu ürünü değerlendirin ve deneyiminizi paylaşın.
      </p>

      <div className="space-y-5">
        {/* Ad (name) */}
        <Input
          label="Ad"
          placeholder="Adınız"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (errors.name) setErrors((s) => ({ ...s, name: undefined }));
          }}
          error={errors.name}
        />

        {/* Puan (rating) */}
        <div>
          <label className="block text-sm font-medium text-text mb-1.5">Puan</label>
          <div className="flex items-center gap-1" role="radiogroup" aria-label="Puan">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                type="button"
                key={star}
                onClick={() => {
                  setRating(star);
                  if (errors.rating)
                    setErrors((s) => ({ ...s, rating: undefined }));
                }}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                className="p-0.5 cursor-pointer"
                aria-label={`${star} yıldız`}
                aria-pressed={rating === star}
              >
                <svg
                  className={`w-7 h-7 transition-colors ${
                    star <= (hoverRating || rating) ? "text-gold" : "text-border"
                  }`}
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d={STAR_PATH} />
                </svg>
              </button>
            ))}
          </div>
          {errors.rating && (
            <p className="mt-1.5 text-sm text-error">{errors.rating}</p>
          )}
        </div>

        {/* Başlık (title) */}
        <Input
          label="Başlık"
          placeholder="Yorumunuz için kısa bir başlık (isteğe bağlı)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        {/* Yorum (comment) */}
        <div className="w-full">
          <label
            htmlFor="review-comment"
            className="block text-sm font-medium text-text mb-1.5"
          >
            Yorum
          </label>
          <textarea
            id="review-comment"
            rows={4}
            placeholder="Bu ürün hakkındaki düşünceleriniz..."
            value={comment}
            onChange={(e) => {
              setComment(e.target.value);
              if (errors.comment)
                setErrors((s) => ({ ...s, comment: undefined }));
            }}
            className={`w-full px-5 py-3.5 bg-secondary/20 border rounded-2xl text-text placeholder:text-text-muted
              transition-all duration-200 resize-y
              focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary
              ${errors.comment ? "border-error focus:ring-error/20 focus:border-error" : "border-border"}`}
          />
          {errors.comment && (
            <p className="mt-1.5 text-sm text-error">{errors.comment}</p>
          )}
        </div>

        {/* Server-side error / success messages */}
        {serverError && (
          <p className="text-sm font-medium text-error">{serverError}</p>
        )}
        {success && (
          <p className="text-sm font-medium text-success">
            Yorumunuz başarıyla gönderildi. Teşekkür ederiz!
          </p>
        )}

        <Button type="submit" size="lg" loading={submitting} disabled={submitting}>
          {submitting ? "Gönderiliyor..." : "Yorumu Gönder"}
        </Button>
      </div>
    </form>
  );
}
