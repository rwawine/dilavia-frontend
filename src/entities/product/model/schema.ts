import { z } from "zod";

export const materialSchema = z.object({
    name: z.string(),
    type: z.string(),
    color: z.string().nullable().optional(),
});

export const deliverySchema = z.object({
    available: z.boolean(),
    cost: z.string(),
    time: z.string(),
});

export const installmentPlanSchema = z.object({
    bank: z.string(),
    installment: z.object({
        durationMonths: z.number(),
        interest: z.string(),
        additionalFees: z.string(),
    }),
    credit: z.object({
        durationMonths: z.number(),
        interest: z.string(),
    }),
});

export const dimensionSchema = z.object({
    id: z.string(),
    width: z.number(),
    length: z.number(),
    height: z.number().nullable().optional(),
    depth: z.number().nullable().optional(),
    price: z.number(),
    oldPrice: z.number().optional(),
    additionalOptions: z.array(z.object({
        name: z.string(),
        available: z.boolean(),
        price: z.number(),
        type: z.string().optional(),
        color: z.string().optional(),
        image: z.string().optional(),
    })).optional(),
});

export const productSchema = z.object({
    id: z.string(),
    name: z.string(),
    slug: z.string(),
    description: z.string(),
    price: z.object({
        current: z.number(),
        old: z.number().nullable().optional(),
    }),
    seo: z.object({
        metaTitle: z.string().nullable().optional(),
        metaDescription: z.string().nullable().optional(),
        keywords: z.array(z.string()).nullable().optional(),
        canonicalURL: z.string().nullable().optional(),
        metaRobots: z.string().nullable().optional(),
        preventIndexing: z.boolean().nullable().optional(),
        shareImage: z.object({ url: z.string() }).nullable().optional(),
        structuredDataJson: z.record(z.string(), z.unknown()).nullable().optional(),
    }).nullable().optional(),
    category: z.object({
        code: z.string(),
        name: z.string(),
    }).optional(),
    subcategory: z.object({
        code: z.string(),
        name: z.string(),
    }).optional(),
    popularity: z.number().optional(),
    images: z.array(z.string()).optional(),
    dimensions: z.array(dimensionSchema).optional(),
    sleepingPlace: z
        .object({
            width: z.number().nullable().optional(),
            length: z.number().nullable().optional(),
        })
        .nullable()
        .optional(),
    features: z.array(z.string()).optional(),
    style: z.string().optional(),
    color: z.string().nullable().optional(),
    country: z.string().optional(),
    warranty: z.string().optional(),
    availability: z.string().optional(),
    manufacturing: z.string().optional(),
    configuration: z.string().optional(),
    filler: z.string().optional(),
    legs: z.string().optional(),
    frame: z.string().optional(),
    mechanism: z.boolean().optional(),
    materials: z.array(materialSchema).optional(),
    delivery: deliverySchema.optional(),
    installmentPlans: z.array(installmentPlanSchema).optional(),
});

export type Product = z.infer<typeof productSchema>;
export type Dimension = z.infer<typeof dimensionSchema>;
