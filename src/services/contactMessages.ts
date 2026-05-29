/**
 * Клиент обращений (форма обратной связи / callback).
 * POST /contact-messages/submit в Strapi.
 */

import { post, StrapiError } from "@/lib/strapi/client";

export interface ContactMessageInput {
  kind: "contact" | "contact_form";
  name: string;
  phone?: string;
  email?: string;
  topic?: string;
  message: string;
  source?: string;
}

export type ContactMessageSuccess = {
  ok: true;
  messageId: number | string;
  message: string;
};

export type ContactMessageFailure = {
  ok: false;
  message: string;
};

export type ContactMessageResult =
  | ContactMessageSuccess
  | ContactMessageFailure;

export async function submitContactMessage(
  input: ContactMessageInput,
): Promise<ContactMessageResult> {
  try {
    return await post<ContactMessageSuccess, ContactMessageInput>(
      "/contact-messages/submit",
      input,
    );
  } catch (err) {
    if (err instanceof StrapiError) {
      const details = err.details as { message?: string } | undefined;
      return {
        ok: false,
        message: details?.message ?? "Не удалось отправить сообщение.",
      };
    }
    return {
      ok: false,
      message: "Не удалось связаться с сервером. Проверьте интернет.",
    };
  }
}
