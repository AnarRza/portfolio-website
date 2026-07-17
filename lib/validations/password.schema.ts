import { z } from "zod";

export const strongPassword = z
  .string()
  .min(8, "Ən azı 8 simvol")
  .max(128)
  .regex(/[A-Z]/, "Ən azı bir böyük hərf")
  .regex(/[0-9]/, "Ən azı bir rəqəm");

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1).max(256),
    newPassword: strongPassword,
    confirmPassword: z.string().min(1).max(256),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "Şifrələr uyğun gəlmir",
    path: ["confirmPassword"],
  });
