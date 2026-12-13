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
  // current допускаем null/undefined: товар с незаполненной ценой не должен
  // ронять валидацию всей карточки (в mapProduct есть дефолт 0).
  current: z.number().nullable().optional(),
  old: z.number().nullable().optional(),
});

export const DimensionSchema = z.object({
  id: z.number().or(z.string()).optional(),
  // Пустое поле в CMS не должно делать товар недоступным (404): считаем его нулём.
  width: z.number().nullable().optional().transform((v) => v ?? 0),
  length: z.number().nullable().optional().transform((v) => v ?? 0),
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

/**
 * Relation на category-page (источник истины для категорий товара).
 * Заменяет старые компоненты category/subcategory.
 */
export const CategoryPageRefSchema = z.object({
  documentId: z.string().optional(),
  slug: z.string(),
  title: z.string().nullable().optional(),
});

const SeoComponentSchema = z.object({
  metaTitle: z.string().nullable().optional(),
  metaDescription: z.string().nullable().optional(),
  keywords: z.any().optional(),
  canonicalURL: z.string().nullable().optional(),
  metaRobots: z.string().nullable().optional(),
  shareImage: z.any().optional(),
});

const SleepingPlaceSchema = z.object({
  width: z.number().nullable().optional(),
  length: z.number().nullable().optional(),
});

export const ProductSchema = z.object({
  id: z.number().optional(),
  documentId: z.string().optional(),
  name: z.string(),
  slug: z.string(),
  shortDescription: z.string().nullable().optional(),
  description: z
    .union([z.string(), z.array(z.any())])
    .nullable()
    .optional(),
  // price теперь single, но допускаем массив для совместимости с устаревшими записями.
  price: z.union([PriceSchema, z.array(PriceSchema)]).nullable().optional(),
  images: StrapiImageResponseSchema,
  // Источник истины — relations на category-page.
  categoryPage: CategoryPageRefSchema.nullable().optional(),
  subcategoryPage: CategoryPageRefSchema.nullable().optional(),
  dimension: z.array(DimensionSchema).nullable().optional(),
  // Компонент sleeping-place (ширина/длина спального места, см) — необязателен.
  // В Strapi компонент repeatable → приходит МАССИВОМ; на всякий случай допускаем и объект.
  sleepingPlace: z
    .union([SleepingPlaceSchema, z.array(SleepingPlaceSchema)])
    .nullable()
    .optional(),
  material: z.array(ProductMaterialSchema).nullable().optional(),
  popularity: z.number().nullable().optional(),
  style: z.string().nullable().optional(),
  color: z.string().nullable().optional(),
  country: z.string().nullable().optional(),
  warranty: z.string().nullable().optional(),
  availability: z.union([z.string(), z.boolean()]).nullable().optional(),
  manufacturing: z.string().nullable().optional(),
  installmentPlans: z.array(InstallmentPlanSchema).nullable().optional(),
  // shared.seo (single) — все SEO-поля через CMS.
  seo: SeoComponentSchema.nullable().optional(),
  features: z
    .array(
      z.object({
        // Strapi отдаёт null для пустого поля компонента (не undefined).
        // .optional() сам по себе null НЕ пропускает → товар с пустым
        // компонентом «features» падал валидацию и отдавал 404. Допускаем null.
        features: z.array(z.string()).nullable().optional(),
      }),
    )
    .nullable()
    .optional(),
  isHit: z.boolean().nullable().optional(),
  isNew: z.boolean().nullable().optional(),
});

// --- Fabric Schemas ---

export const FabricVariantSchema = z.object({
  id: z.number().or(z.string()),
  name: z.string(), // This maps to color name in many places
  code: z.string().nullable().optional(),
  image: z.union([StrapiImageResponseSchema, z.null()]).optional(),
});

export const TechnicalSpecificationsSchema = z.object({
  // `fabricType` удалён: такого поля нет в компоненте Strapi
  // (subcategory.technical-specifications) — он всегда был undefined.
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
  // @deprecated `description`/`thumbnail`/`ai_generated` — legacy-поля старой
  // схемы блога. В текущем Strapi blog-post их НЕТ (есть excerpt + coverImage).
  // Оставлены опциональными как fallback, т.к. страницы блога ещё читают
  // thumbnail/ai_generated. Удалять вместе с UI-ветками (app/blog/*).
  description: z.string().nullable().optional(),
  excerpt: z.string().nullable().optional(),
  content: z.array(z.any()).nullable().optional(),
  publishedAt: z.string().nullable().optional(),
  createdAt: z.string().nullable().optional(),
  thumbnail: StrapiImageResponseSchema,
  coverImage: StrapiImageResponseSchema,
  readTime: z.number().nullable().optional(),
  featured: z.boolean().nullable().optional(),
  author: z.string().nullable().optional(),
  category: z.string().nullable().optional(),
  tags: z.any().nullable().optional(),
  seo: SeoComponentSchema.nullable().optional(),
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
