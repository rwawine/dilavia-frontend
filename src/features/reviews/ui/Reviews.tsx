"use client";

import React, { useState, useEffect } from "react";
import { getApprovedReviews, submitReview } from "@/services/reviews";
import styles from "./Reviews.module.css";
import { Button, Textarea, Input } from "@/shared/ui";
import { useReviewsStrings } from "@/app/providers/UiStringsProvider";

interface Review {
  id: string;
  username: string;
  comment: string;
  rating: number;
  timestamp?: {
    seconds: number;
    nanoseconds: number;
  };
}

function StarRating({
  rating,
  setRating,
}: {
  rating: number;
  setRating: (r: number) => void;
}) {
  const [hoverRating, setHoverRating] = React.useState(0);

  return (
    <div className={styles.starRating} onMouseLeave={() => setHoverRating(0)}>
      {[1, 2, 3, 4, 5].map((value) => {
        const isFilled = value <= (hoverRating || rating);
        return (
          <Button.Root
            key={value}
            type="button"
            className={`${styles.star} ${isFilled ? styles.starFilled : ""}`}
            onMouseEnter={() => setHoverRating(value)}
            onClick={() => setRating(value)}
            aria-label={`Оценка ${value} из 5`}
            variant="neutral"
            mode="ghost"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill={isFilled ? "#F59E0B" : "transparent"}
              stroke={isFilled ? "#F59E0B" : "#D1D5DB"}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
            </svg>
          </Button.Root>
        );
      })}
    </div>
  );
}

export function Reviews() {
  const s = useReviewsStrings();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [username, setUsername] = useState("");
  const [comment, setComment] = useState("");
  const [rating, setRating] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{
    username?: string;
    comment?: string;
    rating?: string;
  }>({});
  const [showAllReviews, setShowAllReviews] = useState(false);
  const ratingRef = React.useRef<HTMLDivElement>(null);

  const displayedReviews = showAllReviews ? reviews : reviews.slice(0, 2);
  const hasMoreReviews = reviews.length > 2;

  const [submitNotice, setSubmitNotice] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    getApprovedReviews(50)
      .then((fetched) => {
        if (!cancelled) setReviews(fetched);
      })
      .catch(() => {
        if (!cancelled) setReviews([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const validateForm = () => {
    const errors: { username?: string; comment?: string; rating?: string } = {};
    if (!username.trim()) errors.username = s.validationName;
    else if (username.length < 2) errors.username = s.validationNameShort;
    else if (username.length > 20) errors.username = s.validationNameLong;
    else if (/https?:\/\//i.test(username))
      errors.username = s.validationNameLinks;
    else if (/[^a-zA-Zа-яА-ЯёЁ0-9 \-]/.test(username))
      errors.username = s.validationNameChars;
    if (!comment.trim()) errors.comment = s.validationComment;
    else if (comment.length < 10) errors.comment = s.validationCommentShort;
    else if (comment.length > 500) errors.comment = s.validationCommentLong;
    else if (/https?:\/\//i.test(comment))
      errors.comment = s.validationCommentLinks;
    if (rating === 0) errors.rating = s.validationRating;
    return errors;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const errors = validateForm();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      if (errors.rating && ratingRef.current) {
        ratingRef.current.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }
      return;
    }
    setFormError(null);
    setSubmitNotice(null);
    setFieldErrors({});
    setIsSubmitting(true);
    try {
      const res = await submitReview({ authorName: username, rating, comment });
      if (res.ok) {
        setUsername("");
        setComment("");
        setRating(0);
        // Отзыв уходит на модерацию — мгновенно на сайте не появляется.
        setSubmitNotice(res.message);
      } else {
        setFormError(res.message || s.submitError);
      }
    } catch (error) {
      console.error("Ошибка при добавлении отзыва:", error);
      setFormError(s.submitError);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.formWrapper}>
        <h2>{s.formTitle}</h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-3 flex flex-col gap-1.5">
            <label htmlFor="review-username" className="text-label-sm text-text-strong-950">
              {s.nameLabel} <span aria-hidden="true">*</span>
            </label>
            <Input.Root hasError={!!fieldErrors.username}>
              <Input.Wrapper>
                <Input.Input
                  id="review-username"
                  name="review-username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  disabled={isSubmitting}
                  maxLength={20}
                  required
                  aria-invalid={!!fieldErrors.username}
                />
              </Input.Wrapper>
            </Input.Root>
            {fieldErrors.username && (
              <div className={styles.errorMessage}>{fieldErrors.username}</div>
            )}
          </div>

          <div className={styles.textareaWrapper}>
            <Textarea
              id="review-comment"
              label={s.commentLabel}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              maxLength={500}
              disabled={isSubmitting}
              error={fieldErrors.comment}
            />
          </div>

          <div className={styles.ratingWrapper} tabIndex={-1} ref={ratingRef}>
            <span className={styles.ratingLabel}>{s.ratingLabel}</span>
            <StarRating rating={rating} setRating={setRating} />
            {fieldErrors.rating && (
              <div className={styles.errorMessage}>{fieldErrors.rating}</div>
            )}
          </div>

          {formError && <div className={styles.formError}>{formError}</div>}
          {submitNotice && (
            <div className={styles.formSuccess} role="status">
              {submitNotice}
            </div>
          )}

          <Button.Root
            type="submit"
            disabled={isSubmitting}
            className="w-full"
          >
            {isSubmitting ? s.submittingButton : s.submitButton}
          </Button.Root>
        </form>
      </div>
      <div className={styles.yandexReviews}>
        <iframe
          src="https://yandex.by/maps-reviews-widget/224622524576?comments"
          width="100%"
          height="600"
          frameBorder="0"
          title={s.yandexIframeTitle}
          loading="lazy"
        ></iframe>
      </div>
      <div className={styles.commentsSection}>
        <h2>{s.listTitle}</h2>
        <div className={styles.comments}>
          {reviews.length > 0 ? (
            <>
              {displayedReviews.map((review) => (
                <div key={review.id} className={styles.comment}>
                  <div className={styles.avatar}>
                    {review.username.charAt(0).toUpperCase()}
                  </div>
                  <div className={styles.commentContent}>
                    <div className={styles.commentHeader}>
                      <strong>{review.username}</strong>
                      <small>
                        {review.timestamp
                          ? new Date(
                            review.timestamp.seconds * 1000,
                          ).toLocaleString("ru-RU")
                          : s.recentTimeFallback}
                      </small>
                    </div>
                    <div className={styles.rating}>
                      {"★".repeat(review.rating)}
                      {"☆".repeat(5 - review.rating)}
                    </div>
                    <p>{review.comment}</p>
                  </div>
                </div>
              ))}
              {hasMoreReviews && !showAllReviews && (
                <Button.Root
                  onClick={() => setShowAllReviews(true)}
                  variant="neutral"
                  mode="stroke"
                  className="w-full"
                >
                  {s.showAllPrefix} ({reviews.length})
                </Button.Root>
              )}
            </>
          ) : (
            <p>{s.emptyText}</p>
          )}
        </div>
      </div>
    </div>
  );
}
