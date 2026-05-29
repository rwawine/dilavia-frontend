/**
 * Form Schemas
 * Validation schemas for contact and checkout forms
 */

import { z } from "zod";

// ============================================================================
// Contact Form
// ============================================================================

/**
 * Schema for contact form validation
 */
export const contactFormSchema = z.object({
  name: z.string().min(2, "Имя должно содержать минимум 2 символа"),
  email: z.string().email("Введите корректный email"),
  phone: z.string().optional(),
  message: z.string().min(10, "Сообщение должно содержать минимум 10 символов"),
  topic: z.string().optional(),
});

export type ContactFormData = z.infer<typeof contactFormSchema>;

// ============================================================================
// Checkout Form
// ============================================================================

/**
 * Schema for checkout/order form validation
 */
export const checkoutFormSchema = z.object({
  firstName: z.string().min(2, "Имя должно содержать минимум 2 символа"),
  lastName: z.string().min(2, "Фамилия должна содержать минимум 2 символа"),
  email: z.string().email("Введите корректный email"),
  phone: z.string().min(10, "Введите корректный номер телефона"),
  address: z.string().min(10, "Адрес должен содержать минимум 10 символов"),
  city: z.string().min(2, "Город должен содержать минимум 2 символа"),
  postalCode: z
    .string()
    .min(5, "Почтовый индекс должен содержать минимум 5 символов"),
  deliveryType: z.enum(["pickup", "delivery"]),
  paymentMethod: z.enum(["card", "cash"]),
});

export type CheckoutFormData = z.infer<typeof checkoutFormSchema>;
