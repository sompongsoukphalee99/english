import { z } from "zod";

export const registerSchema = z.object({
  email: z.string().trim().toLowerCase().email("ຮູບແບບອີເມວບໍ່ຖືກຕ້ອງ"),
  displayName: z.string().trim().min(1).max(40).optional(),
  password: z.string().min(6, "ລະຫັດຜ່ານຕ້ອງມີຢ່າງໜ້ອຍ 6 ຕົວອັກສອນ").max(128),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().min(1, "ກະລຸນາປ້ອນອີເມວ"),
  password: z.string().min(1, "ກະລຸນາປ້ອນລະຫັດຜ່ານ"),
});

export const requestOtpSchema = z.object({
  email: z.string().trim().toLowerCase().email("ຮູບແບບອີເມວບໍ່ຖືກຕ້ອງ"),
});

export const verifyOtpSchema = z.object({
  email: z.string().trim().toLowerCase().email("ຮູບແບບອີເມວບໍ່ຖືກຕ້ອງ"),
  code: z.string().trim().regex(/^\d{6}$/, "ລະຫັດ OTP ຕ້ອງເປັນຕົວເລກ 6 ຫຼັກ"),
  displayName: z.string().trim().min(1).max(40).optional(),
});

export const syncProgressSchema = z.object({
  progress: z.record(z.unknown()),
  clientVersion: z.number().int().min(0).optional(),
});

export const saveInkSchema = z.object({
  ink: z.array(z.array(z.array(z.number()))).max(500),
  score: z.number().int().min(0).max(100),
});

export const updateProfileSchema = z.object({
  displayName: z.string().trim().min(1, "ຊື່ສະແດງຫ້າມວ່າງ").max(40).optional(),
  avatarUrl: z
    .string()
    .max(350_000, "ໄຟລ໌ຮູບໃຫຍ່ເກີນໄປ")
    .refine(
      (v) => v === "" || v.startsWith("data:image/") || v.startsWith("https://"),
      "ຮູບແບບຮູບພາບບໍ່ຖືກຕ້ອງ"
    )
    .nullable()
    .optional(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type RequestOtpInput = z.infer<typeof requestOtpSchema>;
export type VerifyOtpInput = z.infer<typeof verifyOtpSchema>;
export type SyncProgressInput = z.infer<typeof syncProgressSchema>;
export type SaveInkInput = z.infer<typeof saveInkSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
