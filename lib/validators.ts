import { z } from 'zod';

export const guideRequestSchema = z.object({
  topic: z.string().min(5).max(120),
  source: z.enum(['ebay', 'aliexpress']),
  productCount: z.number().int().min(3).max(10),
  tone: z.enum(['formal', 'friendly', 'script']).default('friendly'),
});

export type GuideRequestInput = z.infer<typeof guideRequestSchema>;

export const productSchema = z.object({
  id: z.string(),
  title: z.string(),
  price: z.string(),
  imageUrl: z.string().url().optional().nullable(),
  affiliateUrl: z.string().optional(),
  marketplace: z.enum(['ebay', 'aliexpress']),
});

export const guideGenerationRequestSchema = guideRequestSchema.extend({
  products: z.array(productSchema).min(1),
});

export type GuideGenerationInput = z.infer<typeof guideGenerationRequestSchema>;

export const guideContentSchema = z.object({
  title: z.string(),
  intro: z.string(),
  sections: z
    .array(
      z.object({
        productId: z.string(),
        heading: z.string(),
        summary: z.string(),
        pros: z.array(z.string()).min(1),
        cons: z.array(z.string()).min(1),
        price: z.string(),
        affiliateUrl: z.string(),
      })
    )
    .min(1),
  comparisonTable: z.array(z.record(z.string(), z.string())),
  conclusion: z.string(),
});

export type GuideContentInput = z.infer<typeof guideContentSchema>;

export const guidePersistSchema = z.object({
  request: guideRequestSchema,
  products: z.array(productSchema).min(1),
  guide: guideContentSchema,
});

export type GuidePersistInput = z.infer<typeof guidePersistSchema>;
