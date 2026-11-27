import { z } from "zod";

export const registerSchema = z.object({
  username: z.string().trim().min(2).max(40),
  email: z.string().trim().email().max(254),
  password: z.string().min(8).max(72),
});

export const loginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(72),
});

export const submitSchema = z.object({
  answers: z.array(z.object({
    questionId: z.string().regex(/^[a-f\d]{24}$/i),
    selectedAnswer: z.number().int().min(0).max(3).nullable(),
  })).length(10),
});

export const profileSchema = z.object({
  username: z.string().trim().min(2).max(40),
});

export function parseBody<S extends z.ZodType>(
  schema: S,
  body: unknown,
): z.output<S> {
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    const error = new Error(parsed.error.issues.map((issue) => issue.message).join(", "));
    error.name = "ValidationError";
    throw error;
  }
  return parsed.data;
}
