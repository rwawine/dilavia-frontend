/**
 * Contact Actions
 * Отправка формы обратной связи через Strapi `/contact-messages/submit`.
 * Запись попадает в админку + триггерит email через lifecycle.
 */

import { createAction } from "./createAction";
import {
  contactFormSchema,
  type ContactFormData,
} from "@/shared/lib/validation/schemas";
import { submitContactMessage } from "@/services/contactMessages";

export const submitContactForm = createAction(
  contactFormSchema,
  async (data: ContactFormData) => {
    const result = await submitContactMessage({
      kind: "contact_form",
      name: data.name,
      email: data.email,
      phone: data.phone,
      topic: data.topic || "Общий вопрос",
      message: data.message,
    });

    if (!result.ok) {
      return {
        success: false,
        error:
          result.message ||
          "Произошла ошибка при отправке сообщения. Попробуйте позже.",
      };
    }

    return {
      success: true,
      message:
        "Сообщение успешно отправлено! Мы свяжемся с вами в ближайшее время.",
    };
  },
);
