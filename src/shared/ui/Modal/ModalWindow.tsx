"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { Input, Button, Checkbox, Textarea } from "@/shared/ui";
import styles from "./ModalWindow.module.css";

export type ModalContent = {
  type: "text" | "form" | "discount";
  title?: string;
  content?: string;
  image?: string;
  buttonText?: string;
  onButtonClick?: () => void;
};

interface ModalWindowProps {
  isOpen: boolean;
  onClose: () => void;
  content: ModalContent;
}

export default function ModalWindow({
  isOpen,
  onClose,
  content,
}: ModalWindowProps) {
  const [isPrivacyAccepted, setIsPrivacyAccepted] = useState(false);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, onClose]);

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const renderContent = () => {
    switch (content.type) {
      case "text":
        return (
          <div className={styles.textContent}>
            {content.title && <h2 className={styles.title}>{content.title}</h2>}
            {content.content && (
              <p className={styles.text}>{content.content}</p>
            )}
            {content.buttonText && (
              <Button.Root
                className={styles.button}
                onClick={content.onButtonClick || onClose}
              >
                {content.buttonText}
              </Button.Root>
            )}
          </div>
        );

      case "form":
        return (
          <div className={styles.formContent}>
            {content.title && <h2 className={styles.title}>{content.title}</h2>}
            <ContactForm
              onClose={onClose}
              isPrivacyAccepted={isPrivacyAccepted}
              setIsPrivacyAccepted={setIsPrivacyAccepted}
            />
          </div>
        );

      case "discount":
        return (
          <div className={styles.discountContent}>
            {content.image && (
              <div className={styles.imageContainer}>
                <Image
                  src={content.image}
                  alt="Скидка"
                  width={300}
                  height={200}
                  className={styles.discountImage}
                  style={{ objectFit: "cover" }}
                />
              </div>
            )}
            <div className={styles.discountText}>
              {content.title && (
                <h2 className={styles.title}>{content.title}</h2>
              )}
              {content.content && (
                <p className={styles.text}>{content.content}</p>
              )}
              {content.buttonText && (
                <Button.Root
                  className={styles.button}
                  onClick={content.onButtonClick || onClose}
                >
                  {content.buttonText}
                </Button.Root>
              )}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className={styles.modalOverlay}
          onClick={handleBackdropClick}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          <motion.div
            className={styles.modal}
            initial={{ opacity: 0, scale: 0.8, y: 50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 50 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            <Button.Root
              className={styles.closeButton}
              onClick={onClose}
              variant="neutral"
              mode="ghost"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path
                  d="M18 6L6 18M6 6L18 18"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Button.Root>
            {renderContent()}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// Компонент формы обратной связи
function ContactForm({
  onClose,
  isPrivacyAccepted,
  setIsPrivacyAccepted,
}: {
  onClose: () => void;
  isPrivacyAccepted: boolean;
  setIsPrivacyAccepted: (value: boolean) => void;
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");

  const [errors, setErrors] = useState<{
    name: string;
    phone: string;
    message: string;
  }>({ name: "", phone: "", message: "" });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<{
    type: "success" | "error" | null;
    message: string;
  }>({ type: null, message: "" });

  // Валидация одного поля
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

  // Валидация всей формы — возвращает объект ошибок
  const validateAllFields = (): {
    name: string;
    phone: string;
    message: string;
  } => {
    return {
      name: validateField("name", name),
      phone: validateField("phone", phone),
      message: validateField("message", message),
    };
  };

  // Обработчик отправки формы
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Проверяем согласие с политикой
    if (!isPrivacyAccepted) {
      setSubmitStatus({
        type: "error",
        message: "Необходимо согласиться с обработкой персональных данных",
      });
      return;
    }

    // Валидируем все поля и сразу устанавливаем ошибки
    const newErrors = validateAllFields();
    setErrors(newErrors);

    // Если есть ошибки — не отправляем
    if (newErrors.name || newErrors.phone || newErrors.message) {
      return;
    }

    setIsSubmitting(true);
    setSubmitStatus({ type: null, message: "" });

    try {
      const { submitContactMessage } = await import("@/services/contactMessages");
      const result = await submitContactMessage({
        kind: "contact",
        name,
        phone,
        message,
        source: "modal",
      });

      if (result.ok) {
        setSubmitStatus({
          type: "success",
          message:
            "Сообщение успешно отправлено! Мы свяжемся с вами в ближайшее время.",
        });

        setName("");
        setPhone("");
        setMessage("");
        setErrors({ name: "", phone: "", message: "" });

        setTimeout(() => onClose(), 2000);
      } else {
        setSubmitStatus({
          type: "error",
          message:
            result.message ||
            "Произошла ошибка при отправке. Попробуйте еще раз.",
        });
      }
    } catch (error) {
      console.error("Ошибка отправки:", error);
      setSubmitStatus({
        type: "error",
        message:
          "Произошла ошибка при отправке. Проверьте подключение к интернету.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Обработчик изменения поля с валидацией
  const handleFieldChange = (
    fieldName: "name" | "phone" | "message",
    value: string,
  ) => {
    // Обновляем значение
    if (fieldName === "name") setName(value);
    else if (fieldName === "phone") setPhone(value);
    else setMessage(value);

    // Сбрасываем ошибку отправки
    if (submitStatus.type) {
      setSubmitStatus({ type: null, message: "" });
    }

    // Если есть ошибка для этого поля — перевалидируем
    if (errors[fieldName]) {
      const error = validateField(fieldName, value);
      setErrors((prev) => ({ ...prev, [fieldName]: error }));
    }
  };

  // Обработчик blur — показываем ошибку при выходе из поля
  const handleBlur = (
    fieldName: "name" | "phone" | "message",
    value: string,
  ) => {
    const error = validateField(fieldName, value);
    setErrors((prev) => ({ ...prev, [fieldName]: error }));
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      {submitStatus.type && (
        <div className={`${styles.submitStatus} ${styles[submitStatus.type]}`}>
          {submitStatus.message}
        </div>
      )}

      <div className="flex flex-col gap-1.5">
        <label htmlFor="modal-name" className="text-label-sm text-text-strong-950">
          Ваше имя <span aria-hidden="true">*</span>
        </label>
        <Input.Root hasError={!!errors.name}>
          <Input.Wrapper>
            <Input.Input
              id="modal-name"
              name="modal-name"
              value={name}
              onChange={(e) => handleFieldChange("name", e.target.value)}
              onBlur={() => handleBlur("name", name)}
              disabled={isSubmitting}
              required
              aria-invalid={!!errors.name}
            />
          </Input.Wrapper>
        </Input.Root>
        {errors.name && (
          <span role="alert" className="text-paragraph-xs text-error-base">
            {errors.name}
          </span>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="modal-phone" className="text-label-sm text-text-strong-950">
          Ваш телефон <span aria-hidden="true">*</span>
        </label>
        <Input.Root hasError={!!errors.phone}>
          <Input.Wrapper>
            <Input.Input
              id="modal-phone"
              name="modal-phone"
              type="tel"
              value={phone}
              onChange={(e) => handleFieldChange("phone", e.target.value)}
              onBlur={() => handleBlur("phone", phone)}
              disabled={isSubmitting}
              required
              aria-invalid={!!errors.phone}
            />
          </Input.Wrapper>
        </Input.Root>
        {errors.phone && (
          <span role="alert" className="text-paragraph-xs text-error-base">
            {errors.phone}
          </span>
        )}
      </div>

      <div className={styles.formGroup}>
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
        />
      </div>

      <div className={styles.privacyCheckbox}>
        <Checkbox
          checked={isPrivacyAccepted}
          onCheckedChange={(checked) => setIsPrivacyAccepted(checked)}
          disabled={isSubmitting}
          label={
            <span className={styles.privacyText}>
              Я согласен с обработкой персональных данных в соответствии с{" "}
              <a href="/privacy" className={styles.privacyLink}>
                политикой конфиденциальности
              </a>
            </span>
          }
        />
      </div>

      <Button.Root
        type="submit"
        className={`${styles.button} w-full`}
        disabled={!isPrivacyAccepted || isSubmitting}
      >
        {isSubmitting ? "Отправка..." : "Отправить"}
      </Button.Root>
    </form>
  );
}
