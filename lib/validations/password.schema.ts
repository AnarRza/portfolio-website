import { z } from "zod";

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1).max(256),
    newPassword: z
      .string()
      .min(8)
      .max(256)
      .regex(/[A-Z]/, "Böyük hərf lazımdır")
      .regex(/[0-9]/, "Rəqəm lazımdır"),
    confirmPassword: z.string().min(1).max(256),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "Şifrələr uyğun gəlmir",
    path: ["confirmPassword"],
  });
