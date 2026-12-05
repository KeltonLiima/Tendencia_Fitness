import { z } from 'zod';

const phoneSchema = z
  .string()
  .trim()
  .min(1, 'Informe seu telefone/WhatsApp.')
  .regex(/^[0-9+\-()\s]{10,20}$/, 'Informe um telefone válido com DDD.')
  .refine((value) => {
    const digits = value.replace(/\D/g, '');
    return digits.length >= 10 && digits.length <= 15;
  }, 'Informe um telefone válido com DDD.');

const passwordSchema = z
  .string()
  .min(8, 'A senha deve ter no mínimo 8 caracteres.')
  .max(72, 'A senha deve ter no máximo 72 caracteres.')
  .regex(/[A-Za-z]/, 'A senha deve conter pelo menos uma letra.')
  .regex(/\d/, 'A senha deve conter pelo menos um número.');

export const loginSchema = z.object({
  email: z.string().trim().min(1, 'Informe seu e-mail.').email('Informe um e-mail válido.'),
  password: z.string().min(1, 'Informe sua senha.'),
});

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Informe seu nome completo.')
      .max(120, 'O nome deve ter no máximo 120 caracteres.'),
    email: z.string().trim().min(1, 'Informe seu e-mail.').email('Informe um e-mail válido.'),
    phone: phoneSchema,
    password: passwordSchema,
    confirmPassword: z.string().min(1, 'Confirme sua senha.'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'As senhas não coincidem.',
    path: ['confirmPassword'],
  });

export const forgotPasswordSchema = z.object({
  email: z.string().trim().min(1, 'Informe seu e-mail.').email('Informe um e-mail válido.'),
});

export const resetPasswordSchema = z
  .object({
    password: passwordSchema,
    confirmPassword: z.string().min(1, 'Confirme sua senha.'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'As senhas não coincidem.',
    path: ['confirmPassword'],
  });

export const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Informe seu nome completo.')
    .max(120, 'O nome deve ter no máximo 120 caracteres.'),
  phone: phoneSchema,
});

export const imageUrlSchema = z
  .string()
  .trim()
  .min(1, 'Informe uma imagem.')
  .regex(/^(https?:\/\/|\/).+/i, 'Informe uma URL de imagem válida.');

export const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'O nome deve ter pelo menos 2 caracteres.')
    .max(80, 'O nome deve ter no máximo 80 caracteres.'),
  slug: z
    .string()
    .trim()
    .max(90, 'O slug deve ter no máximo 90 caracteres.')
    .regex(/^[a-z0-9-]*$/, 'Use apenas letras minúsculas, números e hífens.')
    .optional(),
  description: z.string().trim().max(600, 'A descrição deve ter no máximo 600 caracteres.').optional(),
  imageUrl: z
    .string()
    .trim()
    .max(1000)
    .refine(
      (value) => !value || /^(https?:\/\/|\/).+/i.test(value),
      'Informe uma URL de imagem válida.',
    )
    .optional(),
  active: z.boolean(),
});

export const profileUpdateSchema = profileSchema;

const optionalUrlSchema = (message: string) =>
  z
    .string()
    .trim()
    .max(1000, 'A URL deve ter no máximo 1000 caracteres.')
    .refine((value) => !value || /^(https?:\/\/|\/).+/i.test(value), message);

const optionalEmailSchema = z
  .string()
  .trim()
  .max(160, 'O e-mail deve ter no máximo 160 caracteres.')
  .refine(
    (value) => !value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
    'Informe um e-mail de contato válido.',
  );

const optionalWhatsAppSchema = z
  .string()
  .trim()
  .max(25, 'O WhatsApp deve ter no máximo 25 caracteres.')
  .refine((value) => {
    const digits = value.replace(/\D/g, '');
    return !digits || (digits.length >= 10 && digits.length <= 15);
  }, 'Informe o WhatsApp com DDI e DDD (10 a 15 dígitos).');

const bannerFormSchema = z.object({
  imageUrl: imageUrlSchema,
  title: z
    .string()
    .trim()
    .min(1, 'Informe um título.')
    .max(100, 'O título deve ter no máximo 100 caracteres.'),
  subtitle: z.string().trim().max(220, 'O subtítulo deve ter no máximo 220 caracteres.').optional(),
  ctaLabel: z.string().trim().max(40, 'O texto do botão deve ter no máximo 40 caracteres.').optional(),
  ctaHref: z
    .string()
    .trim()
    .max(300, 'O link deve ter no máximo 300 caracteres.')
    .refine(
      (value) => !value || /^(https?:\/\/|\/).+/i.test(value),
      'Informe um link iniciado por / ou https://.',
    )
    .optional(),
  active: z.boolean().optional(),
});

export const settingsSchema = z.object({
  storeName: z
    .string()
    .trim()
    .min(2, 'Informe o nome da loja.')
    .max(80, 'O nome deve ter no máximo 80 caracteres.'),
  tagline: z.string().trim().max(200, 'A frase deve ter no máximo 200 caracteres.').optional(),
  whatsapp: optionalWhatsAppSchema.optional(),
  email: optionalEmailSchema.optional(),
  instagram: z.string().trim().max(100, 'O Instagram deve ter no máximo 100 caracteres.').optional(),
  address: z.string().trim().max(240, 'O endereço deve ter no máximo 240 caracteres.').optional(),
  logoUrl: optionalUrlSchema('Informe uma URL de logotipo válida.').optional(),
  heroSlides: z.array(bannerFormSchema).max(5, 'Cadastre no máximo 5 slides.'),
  promoBanners: z.array(bannerFormSchema).max(3, 'Cadastre no máximo 3 banners.'),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
export type RegisterFormValues = z.infer<typeof registerSchema>;
export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;
export type ProfileFormValues = z.infer<typeof profileSchema>;
export type CategoryFormValues = z.infer<typeof categorySchema>;
export type BannerFormValues = z.infer<typeof bannerFormSchema>;
export type SettingsFormValues = z.infer<typeof settingsSchema>;
