import { z } from "zod";

// --- Base Types ---

export const StrapiImageResultSchema = z.object({
  id: z.number().optional(),
  url: z.string(),
  alternativeText: z.string().nullable().optional(),
  width: z.number().optional(),
  height: z.number().optional(),
});

export const StrapiImageResponseSchema = z
  .array(StrapiImageResultSchema)
  .or(StrapiImageResultSchema)
  .nullable()
  .optional();

// --- Product Schemas ---

export const PriceSchema = z.object({
  current: z.number(),
  old: z.number().nullable().optional(),
});

export const DimensionSchema = z.object({
  id: z.number().or(z.string()).optional(),
  width: z.number(),
  length: z.number(),
  height: z.number().nullable().optional(),
  depth: z.number().nullable().optional(),
  price: z.number().nullable().optional(),
  additionalOptions: z.any().optional(), // Keep flexible for now or define strict JSON structure
});

export const ProductMaterialSchema = z.object({
  name: z.string(),
  type: z.string().nullable().optional(),
  color: z.string().nullable().optional(),
});

export const InstallmentPlanSchema = z.object({
  bank: z.string(),
  installments: z.array(z.any()).optional(), // Consider stricter schema if known
  credits: z.array(z.any()).optional(),
});

export const CategorySchema = z.object({
  code: z.string(),
  name: z.string(),
});

export const ProductSchema = z.object({
  id: z.number().optional(),
  documentId: z.string().optional(),
  name: z.string(),
  slug: z.string(),
  description: z
    .union([z.string(), z.array(z.any())])
    .nullable()
    .optional(),
  price: z.array(PriceSchema).optional(),
  images: StrapiImageResponseSchema,
  category: CategorySchema.nullable().optional(),
  subcategory: CategorySchema.nullable().optional(),
  dimension: z.array(DimensionSchema).nullable().optional(),
  material: z.array(ProductMaterialSchema).nullable().optional(),
  popularity: z.number().nullable().optional(),
  style: z.string().nullable().optional(),
  color: z.string().nullable().optional(),
  country: z.string().nullable().optional(),
  warranty: z.string().nullable().optional(),
  availability: z.coerce.boolean().nullable().optional(),
  manufacturing: z.string().nullable().optional(),
  installmentPlans: z.array(InstallmentPlanSchema).nullable().optional(),
  seo: z
    .object({
      metaTitle: z.string().nullable().optional(),
      metaDescription: z.string().nullable().optional(),
      keywords: z.any().optional(),
      canonicalURL: z.string().nullable().optional(),
      metaRobots: z.string().nullable().optional(),
      shareImage: z.any().optional(),
    })
    .nullable()
    .optional(),
  features: z
    .array(
      z.object({
        features: z.array(z.string()).optional(),
      }),
    )
    .nullable()
    .optional(),
});

// --- Fabric Schemas ---

export const FabricVariantSchema = z.object({
  id: z.number().or(z.string()),
  name: z.string(), // This maps to color name in many places
  code: z.string().nullable().optional(),
  image: z.union([StrapiImageResponseSchema, z.null()]).optional(),
});

export const TechnicalSpecificationsSchema = z.object({
  fabricType: z.string().nullable().optional(),
  abrasionResistance: z.string().nullable().optional(),
  composition: z.string().nullable().optional(),
  compositionLoc: z.string().nullable().optional(),
  origin: z.string().nullable().optional(),
  originLoc: z.string().nullable().optional(),
  applicationAreas: z.array(z.string()).nullable().optional(),
});

export const FabricCollectionSchema = z.object({
  name: z.string(),
  nameLoc: z.string().nullable().optional(),
  supplier: z.string().nullable().optional(),
  careInstructions: z.array(z.string()).nullable().optional(),
  technicalSpecifications: TechnicalSpecificationsSchema.nullable().optional(),
  variants: z.array(FabricVariantSchema).nullable().optional(),
  materialCategory: z
    .object({
      name: z.string().optional(),
      documentId: z.string().optional(),
    })
    .nullable()
    .optional(),
});

export const MaterialCategorySchema = z.object({
  name: z.string(),
  nameLoc: z.string().nullable().optional(),
  documentId: z.string().optional(),
});

// --- Blog Schemas ---

export const BlogPostSchema = z.object({
  id: z.number().optional(),
  documentId: z.string().optional(),
  title: z.string(),
  slug: z.string(),
  description: z.string().nullable().optional(),
  content: z.array(z.any()).nullable().optional(),
  publishedAt: z.string().nullable().optional(),
  createdAt: z.string().nullable().optional(),
  thumbnail: StrapiImageResponseSchema,
  ai_generated: z.boolean().nullable().optional(),
});

// --- Response Wrappers ---

export const StrapiListResponseSchema = <T extends z.ZodTypeAny>(
  itemSchema: T,
) =>
  z.object({
    data: z.array(itemSchema),
    meta: z
      .object({
        pagination: z
          .object({
            page: z.number(),
            pageSize: z.number(),
            pageCount: z.number(),
            total: z.number(),
          })
          .optional(),
      })
      .optional(),
  });

export const StrapiSingleResponseSchema = <T extends z.ZodTypeAny>(
  itemSchema: T,
) =>
  z.object({
    data: z.union([itemSchema, z.array(itemSchema)]).nullable(), // Strapi sometimes returns array for single if filters used incorrectly, but strictly it should be object or null
    meta: z.object({}).optional(),
  });

// --- Inferred Types ---
export type ApiProduct = z.infer<typeof ProductSchema>;
export type ApiFabricCollection = z.infer<typeof FabricCollectionSchema>;
export type ApiFabricVariant = z.infer<typeof FabricVariantSchema>;
export type ApiBlogPost = z.infer<typeof BlogPostSchema>;
export type ApiMaterialCategory = z.infer<typeof MaterialCategorySchema>;
export type ApiImage = z.infer<typeof StrapiImageResultSchema>;
export type ApiTechnicalSpecifications = z.infer<
  typeof TechnicalSpecificationsSchema
>;
