"use client";

import { useState } from "react";
import { submitContactForm } from "@/lib/actions";
import {
  contactFormSchema,
  type ContactFormData,
  type ServerActionResponse,
} from "@/shared/lib/validation/schemas";
import { Input, Select } from "@/shared/ui";
import styles from "./ContactForm.module.css";
import { Button } from "@/shared/ui/Button";
import { Textarea } from "@/shared/ui/Textarea/Textarea";
import { useContactFormStrings } from "@/app/providers/UiStringsProvider";
import { useNotification } from "@/hooks/use-notification";

interface ContactFormProps {
  // Настройки для выпадающего меню контактов
  showContactDropdown?: boolean;
  contactDropdownItems?: Array<{
    label: string;
    value: string;
  }>;

  // Настройки для модальных окон
  showModalFeatures?: boolean;
  modalTitle?: string;
  modalDescription?: string;

  // Общие настройки
  title?: string;
  showPhone?: boolean;
  showTopic?: boolean;
  customStyles?: string;
  onSubmit?: (data: ContactFormData) => void;
  onSuccess?: (result: ServerActionResponse) => void;
  onError?: (error: ServerActionResponse) => void;
}

export function ContactForm({
  contactDropdownItems,
  showModalFeatures = false,
  modalDescription,
  title,
  showPhone = false,
  showTopic = false,
  customStyles,
  onSubmit,
  onSuccess,
  onError,
}: ContactFormProps) {
  const s = useContactFormStrings();
  const resolvedTitle = title ?? s.defaultTitle;
  const resolvedDropdown = contactDropdownItems ?? [
    { label: s.topicCooperation, value: "cooperation" },
    { label: s.topicOrderQuestion, value: "order_question" },
    { label: s.topicProductQuestion, value: "product_question" },
    { label: s.topicOther, value: "other" },
  ];
  const { notification } = useNotification();
  const [formData, setFormData] = useState<ContactFormData>({
    name: "",
    email: "",
    phone: "",
    message: "",
    topic: showTopic ? "" : undefined,
  });

  const [errors, setErrors] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
    topic: "",
  });

  const [touched, setTouched] = useState({
    name: false,
    email: false,
    phone: false,
    message: false,
    topic: false,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<{
    success: boolean;
    message?: string;
    error?: string;
  } | null>(null);

  const validateField = (name: string, value: string) => {
    switch (name) {
      case "name":
        if (!value.trim()) return s.validationNameRequired;
        if (value.trim().length < 2) return s.validationNameMin;
        if (!/^[а-яёА-ЯЁa-zA-Z\s-]+$/.test(value.trim()))
          return s.validationNameChars;
        return "";

      case "email":
        if (!value.trim()) return s.validationEmailRequired;
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()))
          return s.validationEmailFormat;
        return "";

      case "phone": {
        if (!value.trim()) return s.validationPhoneRequired;
        const phoneRegex =
          /^(\+375|375|\+7|8)?[\s\-]?\(?[0-9]{2}\)?[\s\-]?[0-9]{3}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}$/;
        if (!phoneRegex.test(value.replace(/\s/g, "")))
          return s.validationPhoneFormat;
        return "";
      }

      case "message":
        if (!value.trim()) return s.validationMessageRequired;
        if (value.trim().length < 10) return s.validationMessageMin;
        if (value.trim().length > 500) return s.validationMessageMax;
        return "";

      case "topic":
        if (showTopic && !value.trim()) return s.validationTopicRequired;
        return "";

      default:
        return "";
    }
  };

  const handleFieldChange = (name: string) => (value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Сбрасываем статус отправки при изменении формы
    if (result) {
      setResult(null);
    }

    // Валидация при вводе, если поле уже было в фокусе
    if (touched[name as keyof typeof touched]) {
      const error = validateField(name, value);
      setErrors((prev) => ({
        ...prev,
        [name]: error,
      }));
    }
  };

  const handleSelectChange = (
    e: React.ChangeEvent<HTMLSelectElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (result) {
      setResult(null);
    }

    if (touched[name as keyof typeof touched]) {
      const error = validateField(name, value);
      setErrors((prev) => ({
        ...prev,
        [name]: error,
      }));
    }
  };

  const handleBlur = (name: string) => {
    setTouched((prev) => ({
      ...prev,
      [name]: true,
    }));

    const value = formData[name as keyof ContactFormData] || "";
    const error = validateField(name, value);
    setErrors((prev) => ({
      ...prev,
      [name]: error,
    }));
  };

  const validateForm = () => {
    const newErrors = {
      name: validateField("name", formData.name),
      email: validateField("email", formData.email),
      phone: showPhone ? validateField("phone", formData.phone || "") : "",
      message: validateField("message", formData.message),
      topic: showTopic ? validateField("topic", formData.topic || "") : "",
    };

    setErrors(newErrors);
    setTouched({
      name: true,
      email: true,
      phone: true,
      message: true,
      topic: true,
    });

    return (
      !newErrors.name &&
      !newErrors.email &&
      (!showPhone || !newErrors.phone) &&
      !newErrors.message &&
      (!showTopic || !newErrors.topic)
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setResult(null);

    try {
      // Если передан кастомный обработчик, используем его
      if (onSubmit) {
        await onSubmit(formData);
        return;
      }

      // Валидируем форму
      if (!validateForm()) {
        setIsSubmitting(false);
        return;
      }

      // Валидируем данные через схему
      const validatedData = contactFormSchema.parse(formData);
      const response = await submitContactForm(validatedData);

      if (response.data) {
        // setResult(response.data); // Removed to avoid inline message

        if (response.data.success) {
          notification({ 
            title: response.data.message || "Сообщение успешно отправлено!", 
            status: "success" 
          });
          setFormData({
            name: "",
            email: "",
            phone: "",
            message: "",
            topic: showTopic ? "" : undefined,
          });

          // Сбрасываем состояния ошибок и touched
          setErrors({
            name: "",
            email: "",
            phone: "",
            message: "",
            topic: "",
          });
          setTouched({
            name: false,
            email: false,
            phone: false,
            message: false,
            topic: false,
          });

          if (onSuccess) {
            onSuccess(response.data);
          }
        } else {
          // If response.data.success is false but response.data exists
          notification({ 
            title: response.data.error || response.data.message || "Ошибка", 
            status: "error" 
          });
        }
      } else if (response.serverError) {
        const error = { success: false, error: response.serverError };
        // setResult(error);
        notification({ title: response.serverError, status: "error" });
        if (onError) {
          onError(error);
        }
      } else if (response.validationErrors) {
        const error = { success: false, error: s.validationFormGeneric };
        // setResult(error);
        notification({ title: s.validationFormGeneric, status: "error" });
        if (onError) {
          onError(error);
        }
      }
    } catch (error) {
      console.error("Validation error:", error);
      const errorResult = { success: false, error: s.validationFormGeneric };
      // setResult(errorResult);
      notification({ title: s.validationFormGeneric, status: "error" });
      if (onError) {
        onError(errorResult);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={`${styles.containerContactForm} ${customStyles || ""}`}>
      <h2 className={styles.title}>{resolvedTitle}</h2>

      {modalDescription && showModalFeatures && (
        <p className={styles.description}>{modalDescription}</p>
      )}

      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.field}>
          <label htmlFor="name" className={styles.label}>
            {s.nameLabel} <span aria-hidden="true">*</span>
          </label>
          <Input.Root hasError={!!(touched.name && errors.name)}>
            <Input.Wrapper>
              <Input.Input
                id="name"
                name="name"
                value={formData.name}
                onChange={(e) => handleFieldChange("name")(e.target.value)}
                disabled={isSubmitting}
                required
                aria-invalid={!!(touched.name && errors.name)}
              />
            </Input.Wrapper>
          </Input.Root>
          {touched.name && errors.name && (
            <span role="alert" className={styles.errorMessage}>
              {errors.name}
            </span>
          )}
        </div>

        <div className={styles.field}>
          <label htmlFor="email" className={styles.label}>
            {s.emailLabel} <span aria-hidden="true">*</span>
          </label>
          <Input.Root hasError={!!(touched.email && errors.email)}>
            <Input.Wrapper>
              <Input.Input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={(e) => handleFieldChange("email")(e.target.value)}
                disabled={isSubmitting}
                required
                aria-invalid={!!(touched.email && errors.email)}
              />
            </Input.Wrapper>
          </Input.Root>
          {touched.email && errors.email && (
            <span role="alert" className={styles.errorMessage}>
              {errors.email}
            </span>
          )}
        </div>

        {showPhone && (
          <div className={styles.field}>
            <label htmlFor="phone" className={styles.label}>
              {s.phoneLabel} <span aria-hidden="true">*</span>
            </label>
            <Input.Root hasError={!!(touched.phone && errors.phone)}>
              <Input.Wrapper>
                <Input.Input
                  id="phone"
                  name="phone"
                  type="tel"
                  value={formData.phone || ""}
                  onChange={(e) => handleFieldChange("phone")(e.target.value)}
                  disabled={isSubmitting}
                  required
                  aria-invalid={!!(touched.phone && errors.phone)}
                />
              </Input.Wrapper>
            </Input.Root>
            {touched.phone && errors.phone && (
              <span role="alert" className={styles.errorMessage}>
                {errors.phone}
              </span>
            )}
          </div>
        )}

        {showTopic && (
          <Select
            id="topic"
            label={s.topicLabel}
            value={formData.topic || ""}
            onChange={(value) => {
              setFormData((prev) => ({ ...prev, topic: value }));
              if (result) setResult(null);
              if (touched.topic) {
                setErrors((prev) => ({
                  ...prev,
                  topic: validateField("topic", value),
                }));
              }
            }}
            options={resolvedDropdown}
            placeholder={s.topicPlaceholder}
            error={touched.topic ? errors.topic : undefined}
            disabled={isSubmitting}
          />
        )}

        <div className={styles.field}>
          <Textarea
            id="message"
            name="message"
            label={s.messageLabel}
            required
            value={formData.message}
            onChange={handleSelectChange} // Assuming handleSelectChange handles event object or value, let's check
            onBlur={() => handleBlur("message")}
            placeholder={s.messagePlaceholder}
            rows={5}
            disabled={isSubmitting}
            error={touched.message ? errors.message : undefined}
          />
        </div>

        <Button.Root
          type="submit"
          className={`${styles.button} w-full`}
          disabled={isSubmitting}
        >
          {isSubmitting ? s.submittingButton : s.submitButton}
        </Button.Root>
      </form>
    </div>
  );
}
