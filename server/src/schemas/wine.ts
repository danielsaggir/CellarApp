import { z } from "zod";

// Multipart form fields arrive as strings, often padded. Trim optional
// strings here so a whitespace-only value reads as empty downstream
// (e.g. it must not count as user-provided drinkWindow/marketValue).
const optionalTrimmed = z
  .string()
  .transform((s) => s.trim())
  .optional();

// An empty or whitespace-only field means "not provided"; anything else
// must coerce to a valid integer.
function optionalInt(schema: z.ZodNumber) {
  return z
    .preprocess(
      (v) => (typeof v === "string" ? v.trim() : v),
      z.union([z.literal(""), schema]).optional()
    )
    .transform((v) => (v === "" || v === undefined ? undefined : v));
}

export const wineBodySchema = z.object({
  name: z
    .string()
    .transform((s) => s.trim())
    .pipe(z.string().min(1, "Wine name is required")),
  country: z
    .string()
    .transform((s) => s.trim())
    .pipe(z.string().min(1, "Country is required")),
  type: z
    .string()
    .transform((s) => s.trim().toUpperCase())
    .pipe(z.enum(["RED", "WHITE", "ROSE", "SPARKLING", "ORANGE"], {
      errorMap: () => ({ message: "Invalid wine type" }),
    })),
  region: optionalTrimmed,
  winery: optionalTrimmed,
  vintage: optionalInt(z.coerce.number().int().min(1800).max(2100)),
  amount: optionalInt(z.coerce.number().int().min(0)),
  grapes: optionalTrimmed,
  notes: optionalTrimmed,
  drinkWindow: optionalTrimmed,
  marketValue: optionalTrimmed,
});
