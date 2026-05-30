"use client";

import React, { useState } from "react";
import * as Modal from "@/shared/ui/Modal/Dialog";
import { submitReview } from "@/services/reviews";

interface ReviewFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (message: string) => void;
}

export function ReviewFormModal({ isOpen, onClose, onSuccess }: ReviewFormModalProps) {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [username, setUsername] = useState("");
  const [comment, setComment] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{
    rating?: string;
    username?: string;
    comment?: string;
    general?: string;
  }>({});

  const handleSubmit = async () => {
    setFieldErrors({});
    let hasError = false;
    const errors: typeof fieldErrors = {};

    if (rating === 0) {
      errors.rating = "Пожалуйста, поставьте оценку.";
      hasError = true;
    }

    const finalName = isAnonymous ? "Анонимный покупатель" : username.trim();
    if (!finalName) {
      errors.username = "Пожалуйста, введите ваше имя или выберите 'Остаться анонимным'.";
      hasError = true;
    } else if (finalName.length < 2 || finalName.length > 50) {
      errors.username = "Имя должно быть от 2 до 50 символов.";
      hasError = true;
    }

    if (!comment.trim()) {
      errors.comment = "Пожалуйста, напишите отзыв (минимум 10 символов).";
      hasError = true;
    } else if (comment.trim().length < 10) {
      errors.comment = "Отзыв должен содержать минимум 10 символов.";
      hasError = true;
    }

    if (hasError) {
      setFieldErrors(errors);
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await submitReview({ authorName: finalName, rating, comment });
      if (res.ok) {
        setRating(0);
        setUsername("");
        setComment("");
        setIsAnonymous(false);
        onClose();
        if (onSuccess) onSuccess(res.message);
      } else {
        setFieldErrors({ general: res.message });
      }
    } catch {
      setFieldErrors({ general: "Не удалось отправить отзыв. Попробуйте позже." });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal.Root open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <Modal.Content className="p-0 overflow-hidden" showClose={false}>
        {/* Header */}
        <div className="flex items-center gap-3.5 px-5 py-4">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-bg-white-0 ring-1 ring-inset ring-stroke-soft-200">
            <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" className="remixicon size-5 text-text-sub-600">
              <path d="M11.9996 0.5L16.2256 6.68342L23.4123 8.7918L18.8374 14.7217L19.053 22.2082L11.9996 19.6897L4.94617 22.2082L5.16179 14.7217L0.586914 8.7918L7.7736 6.68342L11.9996 0.5ZM11.9996 4.044L9.02186 8.40151L3.95659 9.887L7.18152 14.0655L7.02859 19.34L11.9996 17.566L16.9696 19.34L16.8177 14.0655L20.0416 9.887L14.9773 8.40151L11.9996 4.044ZM9.99959 12C9.99959 13.1046 10.895 14 11.9996 14C13.1042 14 13.9996 13.1046 13.9996 12H15.9996C15.9996 14.2091 14.2087 16 11.9996 16C9.79045 16 7.99959 14.2091 7.99959 12H9.99959Z"></path>
            </svg>
          </div>
          <div>
            <Modal.Title asChild>
              <div className="text-label-sm text-text-strong-950">Оцените нашу работу</div>
            </Modal.Title>
            <div className="mt-1 text-paragraph-xs text-text-sub-600">Оставьте отзыв о нашей мебели и сервисе.</div>
          </div>
          <Modal.Close asChild>
            <button
              onClick={() => {
                if (!isSubmitting) onClose();
              }}
              disabled={isSubmitting}
              className="ml-auto flex size-8 shrink-0 items-center justify-center rounded-full text-text-soft-400 transition-colors hover:bg-bg-weak-50 hover:text-text-sub-600 focus:outline-none disabled:opacity-50"
            >
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" className="remixicon">
                <path d="M11.9997 10.5865L16.9495 5.63672L18.3637 7.05093L13.4139 12.0007L18.3637 16.9504L16.9495 18.3646L11.9997 13.4149L7.04996 18.3646L5.63574 16.9504L10.5855 12.0007L5.63574 7.05093L7.04996 5.63672L11.9997 10.5865Z" />
              </svg>
            </button>
          </Modal.Close>
        </div>

        <div role="separator" className="relative flex w-full items-center h-0 before:absolute before:left-0 before:top-1/2 before:h-px before:w-full before:-translate-y-1/2 before:bg-stroke-soft-200"></div>

        {/* Body */}
        <div className="flex flex-col gap-4 p-5">
          {fieldErrors.general && <div className="text-error-base text-label-sm">{fieldErrors.general}</div>}

          {/* Rating */}
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center">
              <label className="group text-label-sm text-text-strong-950 flex items-center gap-px">
                Ваша оценка <span className="text-error-base ml-1">*</span>
              </label>
            </div>
            <div className="flex w-full gap-2" onMouseLeave={() => setHoverRating(0)}>
              {[1, 2, 3, 4, 5].map((star) => {
                const isActive = star <= (hoverRating || rating);
                return (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    className="group flex h-14 w-full items-center justify-center rounded-10 ring-1 ring-inset ring-stroke-soft-200 transition duration-200 ease-out hover:bg-bg-weak-50 hover:ring-transparent focus:outline-none"
                  >
                    <svg viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" className={`size-8 transition duration-200 ease-out ${isActive ? 'text-yellow-500' : 'text-stroke-sub-300'}`}>
                      <path d="M18.75 7.69221L12.5925 6.95272L9.99671 1.25L7.40096 6.95272L1.25 7.69221L5.7975 11.9626L4.59491 18.125L9.99671 15.0538L15.4051 18.125L14.2025 11.9626L18.75 7.69221Z" fill="currentColor"></path>
                    </svg>
                  </button>
                );
              })}
            </div>
            {fieldErrors.rating && <div className="text-error-base text-paragraph-xs mt-0.5">{fieldErrors.rating}</div>}
          </div>

          {/* Name Input */}
          <div className="flex flex-col gap-1">
            <label className="group cursor-pointer text-label-sm text-text-strong-950 flex items-center gap-px aria-disabled:text-text-disabled-300" htmlFor="reviewer-name">
              Ваше имя {!isAnonymous && <span className="text-primary-base ml-1">*</span>}
            </label>
            <div className={`group relative flex w-full overflow-hidden bg-bg-white-0 text-text-strong-950 shadow-regular-xs transition duration-200 ease-out divide-x divide-stroke-soft-200 before:absolute before:inset-0 before:ring-1 before:ring-inset ${fieldErrors.username ? 'before:ring-error-base' : 'before:ring-stroke-soft-200'} before:pointer-events-none before:rounded-[inherit] before:transition before:duration-200 before:ease-out hover:shadow-none has-[input:focus]:shadow-button-important-focus has-[input:focus]:before:ring-stroke-strong-950 has-[input:disabled]:shadow-none has-[input:disabled]:before:ring-transparent rounded-10`}>
              <label className="group/input-wrapper flex w-full cursor-text items-center bg-bg-white-0 transition duration-200 ease-out hover:[&:not(&:has(input:focus))]:bg-bg-weak-50 has-[input:disabled]:pointer-events-none has-[input:disabled]:bg-bg-weak-50 gap-2 px-3">
                <input
                  type="text"
                  className="w-full bg-transparent bg-none text-paragraph-sm text-text-strong-950 outline-none transition duration-200 ease-out placeholder:text-text-soft-400 focus:outline-none disabled:text-text-disabled-300 disabled:placeholder:text-text-disabled-300 h-10"
                  id="reviewer-name"
                  placeholder="Иван Иванов"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    if (fieldErrors.username) setFieldErrors(prev => ({ ...prev, username: undefined }));
                  }}
                  disabled={isAnonymous}
                />
              </label>
            </div>
            {fieldErrors.username && <div className="text-error-base text-paragraph-xs mt-0.5">{fieldErrors.username}</div>}
          </div>

          {/* Anonymous Checkbox */}
          <div className="flex items-center gap-2 mt-1">
            <button
              type="button"
              role="checkbox"
              aria-checked={isAnonymous}
              onClick={() => {
                setIsAnonymous(!isAnonymous);
                if (fieldErrors.username) setFieldErrors(prev => ({ ...prev, username: undefined }));
              }}
              className="group/checkbox relative flex size-5 shrink-0 items-center justify-center outline-none focus:outline-none"
              id="c1"
            >
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="2" y="2" width="16" height="16" rx="4" className={`transition duration-200 ease-out ${isAnonymous ? 'fill-primary-base' : 'fill-bg-soft-200 hover:fill-bg-sub-300'}`}></rect>
              </svg>
              {isAnonymous && (
                <svg width="10" height="8" viewBox="0 0 10 8" fill="none" xmlns="http://www.w3.org/2000/svg" className="absolute left-1/2 top-1/2 shrink-0 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
                  <path d="M1 3.5L4 6.5L9 1.5" strokeWidth="1.5" className="stroke-white"></path>
                </svg>
              )}
            </button>
            <label className="group cursor-pointer text-text-strong-950 flex items-center gap-px text-paragraph-sm" htmlFor="c1">
              Остаться анонимным
            </label>
          </div>

          {/* Review Textarea */}
          <div className="flex flex-col gap-1 mt-2">
            <label className="group cursor-pointer text-label-sm text-text-strong-950 flex items-center gap-px" htmlFor="product-review">
              Текст отзыва <span className="text-paragraph-sm text-text-sub-600 ml-1">(Необязательно)</span>
            </label>
            <div className={`group/textarea relative flex w-full flex-col rounded-xl bg-bg-white-0 pb-2.5 shadow-regular-xs ring-1 ring-inset ${fieldErrors.comment ? 'ring-error-base' : 'ring-stroke-soft-200'} transition duration-200 ease-out hover:[&:not(:focus-within)]:bg-bg-weak-50 focus-within:shadow-button-important-focus focus-within:ring-stroke-strong-950`}>
              <div className="grid">
                <div className="pointer-events-none relative z-10 flex flex-col gap-2 [grid-area:1/1]">
                  <textarea
                    className="block w-full resize-none text-paragraph-sm text-text-strong-950 outline-none pointer-events-auto h-full bg-transparent pl-3 pr-2.5 pt-2.5 placeholder:text-text-soft-400 focus:outline-none min-h-[78px]"
                    placeholder="Напишите ваши впечатления..."
                    id="product-review"
                    value={comment}
                    maxLength={500}
                    onChange={(e) => {
                      setComment(e.target.value);
                      if (fieldErrors.comment) setFieldErrors(prev => ({ ...prev, comment: undefined }));
                    }}
                  ></textarea>
                  <div className="pointer-events-none flex items-center justify-end gap-1.5 pl-3 pr-2.5">
                    <span className="text-[10px] leading-tight text-text-soft-400">{comment.length}/500</span>
                  </div>
                </div>
              </div>
            </div>
            {fieldErrors.comment && <div className="text-error-base text-paragraph-xs mt-0.5">{fieldErrors.comment}</div>}
          </div>
        </div>

        <div role="separator" className="relative flex w-full items-center h-0 before:absolute before:left-0 before:top-1/2 before:h-px before:w-full before:-translate-y-1/2 before:bg-stroke-soft-200"></div>

        {/* Footer */}
        <div className="grid grid-cols-2 gap-3 px-5 py-4">
          <button
            onClick={onClose}
            className="group relative inline-flex items-center justify-center whitespace-nowrap outline-none transition duration-200 ease-out focus:outline-none ring-1 ring-inset h-9 gap-3 rounded-lg px-3 text-label-sm bg-bg-white-0 text-text-sub-600 shadow-regular-xs ring-stroke-soft-200 hover:bg-bg-weak-50 hover:text-text-strong-950 hover:shadow-none hover:ring-transparent focus-visible:text-text-strong-950 focus-visible:shadow-button-important-focus focus-visible:ring-stroke-strong-950"
          >
            Отмена
          </button>
          <button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="group relative inline-flex items-center justify-center whitespace-nowrap outline-none transition duration-200 ease-out focus:outline-none disabled:pointer-events-none disabled:opacity-70 h-9 gap-3 rounded-lg px-3 text-label-sm bg-primary-base text-white hover:bg-primary-darker focus-visible:shadow-button-primary-focus"
          >
            {isSubmitting ? "Отправка..." : "Отправить"}
          </button>
        </div>
      </Modal.Content>
    </Modal.Root>
  );
}
