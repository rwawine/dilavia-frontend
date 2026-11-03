"use client";

import React, { useState } from "react";
import * as Modal from "@/shared/ui/Modal/Dialog";
import { Input, Button, Checkbox } from "@/shared/ui";
import { TextareaWrapper as Textarea } from "@/shared/ui/Input/TextareaWrapper";
import { submitContactMessage } from "@/services/contactMessages";
import { trackGenerateLead } from "@/lib/analytics/ecommerce";

interface ContactFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  buttonText?: string;
}

export function ContactFormModal({
  isOpen,
  onClose,
  title = "Обсудить проект",
  buttonText = "Отправить",
}: ContactFormModalProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [isPrivacyAccepted, setIsPrivacyAccepted] = useState(false);

  const [errors, setErrors] = useState<{
    name: string;
    phone: string;
    message: string;
    general: string;
  }>({ name: "", phone: "", message: "", general: "" });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const validateField = (fieldName: string, value: string): string => {
    switch (fieldName) {
      case "name":
        if (!value.trim()) return "Имя обязательно для заполнения";
        if (value.trim().length < 2)
          return "Имя должно содержать минимум 2 символа";
        if (!/^[а-яёА-ЯЁa-zA-Z\s-]+$/.test(value.trim())) {
          return "Имя может содержать только буквы, пробелы и дефисы";
        }
        return "";
      case "phone":
        if (!value.trim()) return "Телефон обязателен для заполнения";
        const phoneRegex =
          /^(\+375|375|\+7|8)?[\s\-]?\(?[0-9]{2}\)?[\s\-]?[0-9]{3}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}$/;
        if (!phoneRegex.test(value.replace(/\s/g, ""))) {
          return "Введите корректный номер телефона";
        }
        return "";
      case "message":
        if (!value.trim()) return "Сообщение обязательно для заполнения";
        if (value.trim().length < 10)
          return "Сообщение должно содержать минимум 10 символов";
        if (value.trim().length > 500)
          return "Сообщение не должно превышать 500 символов";
        return "";
      default:
        return "";
    }
  };

  const handleFieldChange = (
    fieldName: "name" | "phone" | "message",
    value: string,
  ) => {
    if (fieldName === "name") setName(value);
    else if (fieldName === "phone") setPhone(value);
    else setMessage(value);

    setErrors((prev) => ({ ...prev, general: "" }));
    if (errors[fieldName]) {
      setErrors((prev) => ({ ...prev, [fieldName]: validateField(fieldName, value) }));
    }
  };

  const handleBlur = (
    fieldName: "name" | "phone" | "message",
    value: string,
  ) => {
    setErrors((prev) => ({ ...prev, [fieldName]: validateField(fieldName, value) }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isPrivacyAccepted) {
      setErrors((prev) => ({
        ...prev,
        general: "Необходимо согласиться с обработкой персональных данных",
      }));
      return;
    }

    const nameError = validateField("name", name);
    const phoneError = validateField("phone", phone);
    const messageError = validateField("message", message);

    setErrors({
      name: nameError,
      phone: phoneError,
      message: messageError,
      general: "",
    });

    if (nameError || phoneError || messageError) {
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await submitContactMessage({
        kind: "contact",
        name,
        phone,
        message,
        source: "modal",
      });

      if (result.ok) {
        trackGenerateLead({ source: "modal" });
        setSubmitSuccess(true);
        setName("");
        setPhone("");
        setMessage("");
        setIsPrivacyAccepted(false);
        setErrors({ name: "", phone: "", message: "", general: "" });

        setTimeout(() => {
          setSubmitSuccess(false);
          onClose();
        }, 3000);
      } else {
        setErrors((prev) => ({
          ...prev,
          general: result.message || "Произошла ошибка при отправке. Попробуйте еще раз.",
        }));
      }
    } catch {
      setErrors((prev) => ({
        ...prev,
        general: "Произошла ошибка при отправке. Проверьте подключение к интернету.",
      }));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      onClose();
    }
  };

  return (
    <Modal.Root open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <Modal.Content className="p-0 overflow-hidden" showClose={false}>
        {/* Header */}
        <div className="flex items-center gap-3.5 px-5 py-4">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-bg-white-0 ring-1 ring-inset ring-stroke-soft-200">
            <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" className="remixicon size-5 text-text-sub-600">
              <path d="M2.00039 12.0001L15.9972 5.00297L15.9953 18.9958L2.00039 12.0001ZM21.9962 13L21.9953 18.9958H17.9953L17.9962 13H21.9962ZM21.9972 5.00297L21.9962 11H17.9962L17.9972 5.00297H21.9972Z"></path>
            </svg>
          </div>
          <div>
            <Modal.Title asChild>
              <div className="text-label-sm text-text-strong-950">{title}</div>
            </Modal.Title>
            <div className="mt-1 text-paragraph-xs text-text-sub-600">
              Оставьте заявку и мы свяжемся с вами
            </div>
          </div>
          <Modal.Close asChild>
            <button
              onClick={handleClose}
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
        {submitSuccess ? (
          <div className="flex flex-col gap-4 p-5 py-8 items-center text-center">
            <div className="size-16 rounded-full bg-success-base/10 flex items-center justify-center text-success-base mb-2">
              <svg viewBox="0 0 24 24" width="32" height="32" fill="currentColor" className="remixicon">
                <path d="M9.9997 15.1709L19.1921 5.97852L20.6063 7.39273L9.9997 17.9993L3.63574 11.6354L5.04996 10.2212L9.9997 15.1709Z" />
              </svg>
            </div>
            <h3 className="text-title-h6 text-text-strong-950">Заявка отправлена!</h3>
            <p className="text-paragraph-sm text-text-sub-600">
              Сообщение успешно отправлено! Мы свяжемся с вами в ближайшее время.
            </p>
          </div>
        ) : (
          <form className="flex flex-col gap-4 p-5" onSubmit={handleSubmit} noValidate>
            {errors.general && (
              <div className="rounded-xl bg-error-base/10 p-3 text-label-sm text-error-base">
                {errors.general}
              </div>
            )}

            <Input
              id="modal-name"
              name="modal-name"
              label="Ваше имя"
              required
              value={name}
              onChange={(e) => handleFieldChange("name", e.target.value)}
              onBlur={() => handleBlur("name", name)}
              disabled={isSubmitting}
              error={errors.name}
              placeholder="Иван Иванов"
            />

            <Input
              id="modal-phone"
              name="modal-phone"
              type="tel"
              label="Ваш телефон"
              required
              value={phone}
              onChange={(e) => handleFieldChange("phone", e.target.value)}
              onBlur={() => handleBlur("phone", phone)}
              disabled={isSubmitting}
              error={errors.phone}
              placeholder="+375 (29) 123-45-67"
            />

            <div>
              <Textarea
                id="modal-message"
                label="Ваше сообщение"
                name="message"
                placeholder="Опишите ваш проект или задайте вопрос"
                rows={4}
                value={message}
                onChange={(e) => handleFieldChange("message", e.target.value)}
                onBlur={() => handleBlur("message", message)}
                disabled={isSubmitting}
                error={errors.message || undefined}
                required
              />
            </div>

            <Checkbox
              id="privacy"
              checked={isPrivacyAccepted}
              onCheckedChange={(checked) => setIsPrivacyAccepted(!!checked)}
              disabled={isSubmitting}
              label={
                <span className="text-text-sub-600 font-normal">
                  Я согласен с обработкой персональных данных в соответствии с{" "}
                  <a href="/privacy" className="text-primary-base hover:underline" target="_blank">
                    политикой конфиденциальности
                  </a>
                </span>
              }
            />

            {/* Footer */}
            <div className="mt-2 flex w-full gap-3">
              <Button.Root className="flex-1" type="button" variant="neutral" mode="ghost" onClick={handleClose} disabled={isSubmitting}>
                Отмена
              </Button.Root>
              <Button.Root className="flex-1" type="submit" disabled={!isPrivacyAccepted || isSubmitting}>
                {isSubmitting ? "Отправка..." : buttonText}
              </Button.Root>
            </div>
          </form>
        )}
      </Modal.Content>
    </Modal.Root>
  );
}
