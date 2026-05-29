"use client";
// Refactored to use next/dynamic with explicit loading for better DX/perf
import React, { useState, useEffect, useRef } from "react";
import { db } from "@/shared/config/firebase";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";
import { ReviewsCarousel } from "./ReviewsCarousel";
import styles from "./ReviewsBlock.module.css";
import Link from "next/link";

interface Review {
  id: string;
  username: string;
  comment: string;
  rating: number;
  timestamp?: { seconds: number; nanoseconds: number };
}

// Skeleton loader for reviews
export function ReviewsSkeleton() {
  return (
    <div className={styles.skeletonWrapper}>
      {[1, 2, 3, 4, 5].map((i) => (
        <div key={i} className={styles.skeletonCard}>
          <div className={styles.skeletonStars} />
          <div className={styles.skeletonText} />
          <div className={styles.skeletonText} style={{ width: "80%" }} />
          <div className={styles.skeletonUser}>
            <div className={styles.skeletonAvatar} />
            <div className={styles.skeletonName} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ReviewsBlock() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isInView, setIsInView] = useState(false);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px" }
    );
    if (containerRef.current) observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isInView) return;

    const commentsRef = collection(db, "feedbacks");
    const q = query(commentsRef, orderBy("timestamp", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedReviews = snapshot.docs.map(
        (doc) =>
          ({
            id: doc.id,
            ...doc.data(),
          }) as Review,
      );
      setReviews(fetchedReviews);

      if (fetchedReviews.length > 0 || !snapshot.metadata.fromCache) {
        setIsLoading(false);
      }
    });
    return () => unsubscribe();
  }, [isInView]);

  if (isInView && !isLoading && reviews.length === 0) {
    return null; // Hide the entire block if no reviews
  }

  return (
    <div ref={containerRef} className={styles.block}>
      <div className={styles.titleWrapper}>
        <h2 className={styles.title}>Отзывы наших клиентов</h2>
        <Link href="/reviews" className={styles.button}>
          <span>Все отзывы</span>
          {/* SVG icon */}
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M10.0097 15.9394L13.949 12.0001L10.0097 8.06072C9.71682 7.76783 9.71682 7.29296 10.0097 7.00007C10.0097 7.00007 10.0097 7.00007 10.0097 7.00007C10.3026 6.70717 10.7775 6.70717 11.0704 7.00007L15.54 11.4697C15.6807 11.6104 15.7597 11.8011 15.7597 12.0001C15.7597 12.199 15.6807 12.3897 15.54 12.5304L11.0704 17.0001C10.7775 17.2929 10.3026 17.2929 10.0097 17.0001C9.71682 16.7072 9.71682 16.2323 10.0097 15.9394Z"
              fill="black"
            />
          </svg>
        </Link>
      </div>
      {!isInView || isLoading ? <ReviewsSkeleton /> : <ReviewsCarousel reviews={reviews} />}
    </div>
  );
}
