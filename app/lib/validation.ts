import { z } from "zod";

// FIX: Zod schemas for input validation/sanitization on API routes

export const propertyFilterSchema = z.object({
  city: z.string().min(1).max(100).optional(),
  property_type: z.string().min(1).max(50).optional(),
  year_built: z.string().regex(/^\d{4}$/).optional(),
  sale_type: z.enum(["Sale", "Rent"]).optional(),
  price: z.object({
    min: z.string().regex(/^\d+$/).optional(),
    max: z.string().regex(/^\d+$/).optional(),
  }).optional(),
  rent: z.object({
    min: z.string().regex(/^\d+$/).optional(),
    max: z.string().regex(/^\d+$/).optional(),
  }).optional(),
  area: z.object({
    min: z.string().regex(/^\d+$/).optional(),
    max: z.string().regex(/^\d+$/).optional(),
  }).optional(),
});

export const paginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
});

export const registerSchema = z.object({
  username: z.string().min(3).max(30).regex(/^[a-zA-Z0-9_]+$/),
  email: z.string().email(),
  password: z.string().min(8).max(100),
  role: z.enum(["user", "admin"]).default("user"),
});

export type PropertyFilterInput = z.infer<typeof propertyFilterSchema>;
export type PaginationInput = z.infer<typeof paginationSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;