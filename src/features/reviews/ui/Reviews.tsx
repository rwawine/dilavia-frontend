"use client";

import { useState, useEffect } from "react";
import { getApprovedReviews } from "@/services/reviews";
import { Button } from "@/shared/ui";
import { useReviewsStrings } from "@/app/providers/UiStringsProvider";
import { APP_CONFIG } from "@/config/app.config";

import "swiper/css";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperType } from "swiper";
import { getYandexReviews } from "@/services/getYandexReviews";
import * as Modal from "@/shared/ui/Modal/Dialog";
import { ReviewFormModal } from "./ReviewFormModal";
import { toast } from "sonner";

interface Review {
  id: string;
  username: string;
  comment: string;
  rating: number;
  timestamp?: {
    seconds: number;
    nanoseconds: number;
  };
  source?: string;
  dateString?: string;
}


export function Reviews({ hideHeader = false }: { hideHeader?: boolean } = {}) {
  const s = useReviewsStrings();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [swiperInstance, setSwiperInstance] = useState<SwiperType | null>(null);
  const [isBeginning, setIsBeginning] = useState(true);
  const [isEnd, setIsEnd] = useState(false);
  const [selectedReview, setSelectedReview] = useState<Review | null>(null);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    Promise.all([getApprovedReviews(50), getYandexReviews()])
      .then(([strapiRev, yandexRev]) => {
        if (!cancelled) setReviews([...strapiRev, ...yandexRev]);
      })
      .catch(() => {
        if (!cancelled) setReviews([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);


  return (
    <div className="w-full">
      {/* New Testimonials Slider Block */}
      <div className="mx-auto flex w-full max-w-[1780px] flex-col gap-6 px-6 lg:gap-12 lg:px-20 mt-16 mb-16">
        {!hideHeader && (
          <div className="flex flex-col gap-8 items-center">
            <iframe className="w-[150px] h-[50px]" src="https://yandex.ru/sprav/widget/rating-badge/224622524576?type=rating" width="150" height="50" frameBorder="0"></iframe>
            <div className="flex flex-col">
              <div className="inline-flex items-center justify-center gap-2 whitespace-nowrap px-2 text-label-sm text-text-sub-600 shadow-custom-input-2 bg-bg-white-0 mb-3 h-7 w-fit rounded-[9px] pr-2.5 pl-1.75 normal-case has-[>.dot]:gap-1 lg:mx-auto">
                <div className="dot flex items-center justify-center before:rounded-full before:bg-current text-primary-base mx-0 size-4 before:size-1.5"></div>
                Отзывы
              </div>
              <p className="text-paragraph-md text-text-sub-600 lg:text-center">
                Почитайте реальные отзывы покупателей о нашей мебели и сервисе.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-start gap-3 lg:justify-center">
                <Button.Root
                  type="button"
                  variant="accent"
                  className="rounded-xl shadow-button-primary"
                  onClick={() => setIsReviewModalOpen(true)}
                >
                  Оставить отзыв
                </Button.Root>
                <a
                  href={APP_CONFIG.google.reviewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center justify-center rounded-xl border border-stroke-soft-200 bg-bg-white-0 px-5 text-label-md text-text-strong-950 transition-colors hover:bg-bg-weak-50"
                >
                  Отзыв в Google
                </a>
              </div>
            </div>
          </div>
        )}

        {reviews.length > 0 ? (
          <div className="relative w-full pt-16 lg:pt-0">
            <button
              onClick={() => swiperInstance?.slidePrev()}
              disabled={isBeginning}
              aria-label="Предыдущий отзыв"
              className="border-stroke-soft-200 group disabled:bg-bg-weak-50 absolute top-0 left-0 flex h-10 w-[calc(50%-6px)] cursor-pointer items-center justify-center rounded-full border bg-white transition-all duration-300 disabled:cursor-not-allowed lg:top-1/2 lg:-left-16 lg:w-10 lg:-translate-y-1/2 z-10 hover:bg-bg-weak-50"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" className="remixicon size-5 transition-all duration-300 text-text-soft-400">
                <path d="M22.0003 13.0001L22.0004 11.0002L5.82845 11.0002L9.77817 7.05044L8.36396 5.63623L2 12.0002L8.36396 18.3642L9.77817 16.9499L5.8284 13.0002L22.0003 13.0001Z"></path>
              </svg>
            </button>

            <Swiper
              observer={true}
              observeParents={true}
              slidesPerView={3}
              spaceBetween={24}
              breakpoints={{
                0: { slidesPerView: 1 },
                768: { slidesPerView: 2 },
                1024: { slidesPerView: 3 },
              }}
              onSwiper={(swiper) => {
                setSwiperInstance(swiper);
                setIsBeginning(swiper.isBeginning);
                setIsEnd(swiper.isEnd);
              }}
              onSlideChange={(swiper) => {
                setIsBeginning(swiper.isBeginning);
                setIsEnd(swiper.isEnd);
              }}
              className="w-full rounded-t-3xl rounded-b-xl"
            >
              {reviews.map((review, i) => {
                const bgLineClasses = ["bg-success-base", "bg-feature-base", "bg-away-base"];
                const starClasses = ["text-success-base", "text-feature-base", "text-away-base"];

                const lineBg = bgLineClasses[i % bgLineClasses.length];
                const starColor = starClasses[i % starClasses.length];

                const isLong = review.comment.length > 120;
                const shortComment = isLong ? review.comment.slice(0, 120) + "..." : review.comment;

                const dateText = review.dateString
                  ? review.dateString
                  : review.timestamp
                    ? new Date(review.timestamp.seconds * 1000).toLocaleDateString("ru-RU", { day: 'numeric', month: 'long', year: 'numeric' })
                    : (review.source === 'Yandex' ? '' : s.recentTimeFallback);

                return (
                  <SwiperSlide key={review.id} className="flex !h-auto">
                    <div className="border-stroke-soft-200 bg-bg-white-0 shadow-regular-xs flex h-full w-full flex-col justify-between gap-8 rounded-[28px] border p-8 lg:gap-10 xl:p-10">
                      {dateText ? (
                        <div className="text-label-sm text-text-soft-400">
                          {dateText}
                        </div>
                      ) : (
                        <div className="text-label-sm text-text-soft-400 opacity-0 select-none">
                          Hidden
                        </div>
                      )}

                      <div className="flex flex-1 flex-col justify-start gap-6">
                        <div className={`relative flex items-center gap-4 before:absolute before:top-1/2 before:-left-[33px] xl:before:-left-[41px] before:h-6 before:w-0.5 before:-translate-y-1/2 before:content-[''] before:${lineBg}`}>
                          <div className={`flex gap-0.5 text-[32px] ${starColor} h-6 w-auto shrink-0 items-center`}>
                            {"★".repeat(review.rating)}
                            <span className="text-stroke-soft-200">{"★".repeat(5 - review.rating)}</span>
                          </div>
                          <p className="text-label-md text-text-soft-400">
                            <span className="text-text-sub-600">{review.rating}/5</span> {review.source === 'Yandex' ? 'Яндекс Карты' : ''}
                          </p>
                        </div>

                        <h3 className="text-title-h6 lg:text-title-h5 text-text-strong-950">
                          {shortComment}
                          {isLong && (
                            <button
                              onClick={() => setSelectedReview(review)}
                              className="text-primary-base ml-2 text-label-md hover:underline cursor-pointer font-normal"
                            >
                              читать полностью
                            </button>
                          )}
                        </h3>
                      </div>

                      <div className="flex flex-col gap-1 mt-auto">
                        <div className="text-label-md text-text-strong-950">{review.username}</div>
                        <div className="text-label-md text-text-sub-600/50 opacity-[.4]">
                          {review.source === 'Yandex' ? "Из Яндекса" : "Покупатель"}
                        </div>
                      </div>
                    </div>
                  </SwiperSlide>
                );
              })}
            </Swiper>

            <button
              onClick={() => swiperInstance?.slideNext()}
              disabled={isEnd}
              aria-label="Следующий отзыв"
              className="border-stroke-soft-200 group disabled:bg-bg-weak-50 absolute top-0 right-0 flex h-10 w-[calc(50%-6px)] cursor-pointer items-center justify-center rounded-full border bg-white transition-all duration-300 disabled:cursor-not-allowed lg:top-1/2 lg:-right-16 lg:w-10 lg:-translate-y-1/2 z-10 hover:bg-bg-weak-50"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" className="remixicon size-5 transition-all duration-300 text-text-sub-600 group-hover:text-text-strong-950">
                <path d="M1.99974 13.0001L1.9996 11.0002L18.1715 11.0002L14.2218 7.05044L15.636 5.63623L22 12.0002L15.636 18.3642L14.2218 16.9499L18.1716 13.0002L1.99974 13.0001Z"></path>
              </svg>
            </button>
          </div>
        ) : (
          <div className="flex w-full items-center justify-center rounded-[28px] border border-stroke-soft-200 bg-bg-white-0 p-10 text-center shadow-regular-xs">
            <p className="text-paragraph-md text-text-sub-600">
              {s.emptyText || "Отзывов пока нет. Станьте первым!"}
            </p>
          </div>
        )}
      </div>

      <Modal.Root open={!!selectedReview} onOpenChange={(open) => !open && setSelectedReview(null)}>
        <Modal.Content className="max-w-[500px]">
          {selectedReview && (
            <>
              <Modal.Header title="Отзыв клиента" />
              <Modal.Body>
                <div className="flex flex-col gap-6 pt-2 pb-6">
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <strong className="text-title-h6">{selectedReview.username}</strong>
                      {selectedReview.dateString || (selectedReview.timestamp ? new Date(selectedReview.timestamp.seconds * 1000).toLocaleDateString("ru-RU") : null) ? (
                        <span className="text-label-sm text-text-soft-400">
                          {selectedReview.dateString || (selectedReview.timestamp ? new Date(selectedReview.timestamp.seconds * 1000).toLocaleDateString("ru-RU", { day: 'numeric', month: 'long', year: 'numeric' }) : "")}
                        </span>
                      ) : null}
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex gap-0.5 text-[18px] text-primary-base">
                        {"★".repeat(selectedReview.rating)}
                        <span className="text-stroke-soft-200">{"★".repeat(5 - selectedReview.rating)}</span>
                      </div>
                      <span className="text-label-sm text-text-sub-600 ml-1">{selectedReview.rating}/5</span>
                    </div>
                  </div>

                  <p className="text-paragraph-lg text-text-strong-950 leading-relaxed whitespace-pre-wrap">
                    {selectedReview.comment}
                  </p>
                </div>
              </Modal.Body>
              <Modal.Footer>
                <div className="text-label-sm text-text-soft-400 w-full">
                  {selectedReview.source === 'Yandex' ? "Источник: Яндекс Карты" : "Оставлен на сайте"}
                </div>
              </Modal.Footer>
            </>
          )}
        </Modal.Content>
      </Modal.Root>

      <ReviewFormModal
        isOpen={isReviewModalOpen}
        onClose={() => setIsReviewModalOpen(false)}
        onSuccess={() => toast.success("Спасибо! Ваш отзыв отправлен и появится после проверки модератором.")}
      />
    </div>
  );
}
