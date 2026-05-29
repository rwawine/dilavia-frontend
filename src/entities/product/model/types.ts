import { Product, Dimension, materialSchema, deliverySchema, installmentPlanSchema } from "./schema";
import { z } from "zod";

export type { Product, Dimension };

export type Material = z.infer<typeof materialSchema>;
export type Delivery = z.infer<typeof deliverySchema>;
export type InstallmentPlan = z.infer<typeof installmentPlanSchema>;

export interface AdditionalOption {
  name: string;
  available: boolean;
  price: number;
  type?: string;
  color?: string;
  image?: string;
}
