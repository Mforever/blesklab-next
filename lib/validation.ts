import { z } from 'zod';

const trimmedString = (min: number, max: number) =>
  z
    .string()
    .trim()
    .min(min)
    .max(max);

export const phoneSchema = z
  .string()
  .trim()
  .max(30)
  .transform((value) => value.replace(/[^\d+]/g, ''))
  .refine((value) => /^\+?\d{10,15}$/.test(value), 'Некорректный телефон');

export const orderSchema = z.object({
  name: trimmedString(1, 100),
  phone: phoneSchema,
  car: trimmedString(0, 120).optional(),
  service: trimmedString(0, 200).optional(),
  message: trimmedString(0, 2000).optional(),
  source: trimmedString(0, 80).optional(),
  selectedZones: z
    .union([z.string().max(500), z.array(z.string().max(80)).max(30)])
    .optional(),
  totalPrice: z.number().finite().min(0).max(10_000_000).optional(),
  packageName: trimmedString(0, 200).optional(),
  bonus: trimmedString(0, 300).optional(),
  ceramicClass: trimmedString(0, 120).optional(),
  ceramicType: trimmedString(0, 120).optional(),
  ceramicPrice: z.number().finite().min(0).max(10_000_000).optional(),
  promotion: trimmedString(0, 200).optional(),
  promoCode: trimmedString(0, 60).optional(),
  consent: z
    .boolean()
    .refine((value) => value === true, 'Нужно согласие на обработку персональных данных'),
  honeypot: z.string().max(200).optional(),
});

export const reviewSchema = z.object({
  name: trimmedString(1, 80),
  carModel: trimmedString(0, 100).optional(),
  service: trimmedString(0, 120).optional(),
  rating: z.number().int().min(1).max(5).default(5),
  text: trimmedString(10, 2000),
  honeypot: z.string().max(200).optional(),
});

export type OrderInput = z.infer<typeof orderSchema>;
export type ReviewInput = z.infer<typeof reviewSchema>;

export function normalizePhoneForDisplay(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  let normalized = digits;
  if (normalized.length === 10 && normalized.startsWith('9')) normalized = '7' + normalized;
  if (normalized.length === 11 && normalized.startsWith('8')) normalized = '7' + normalized.slice(1);
  if (normalized.length === 11 && normalized.startsWith('7')) {
    return `+7 (${normalized.slice(1, 4)}) ${normalized.slice(4, 7)}-${normalized.slice(7, 9)}-${normalized.slice(9, 11)}`;
  }
  return raw.trim();
}

export function formatZodError(error: z.ZodError): string {
  const first = error.issues[0];
  return first?.message || 'Некорректные данные';
}
