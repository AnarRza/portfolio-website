import { z } from "zod";

const LOCALE = z.enum(["az", "en", "ru"]);

export const ForgotPasswordSchema = z.object({
  email: z.string().trim().email().max(320),
  locale: LOCALE.optional(),
});

export type ForgotPasswordInput = z.infer<typeof ForgotPasswordSchema>;

const strongPassword = z
  .string()
  .min(8, "Ən azı 8 simvol")
  .max(128)
  .regex(/[A-Z]/, "Ən azı bir böyük hərf")
  .regex(/[0-9]/, "Ən azı bir rəqəm");

export const ResetPasswordSchema = z
  .object({
    token: z.string().min(1).max(128),
    newPassword: strongPassword,
    confirmPassword: z.string().min(1).max(128),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "Şifrələr uyğun gəlmir",
    path: ["confirmPassword"],
  });

export type ResetPasswordInput = z.infer<typeof ResetPasswordSchema>;
