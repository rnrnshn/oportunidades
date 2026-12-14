import { z } from 'zod'

export const newsletterSubscriptionSchema = z.object({
  name: z.string().trim().min(1, 'Indica o teu nome.').max(120, 'Usa até 120 caracteres no nome.'),
  email: z.string().trim().toLowerCase().max(254, 'O email é demasiado longo.').pipe(z.email('Indica um endereço de email válido.')),
  wantsWhatsApp: z.boolean(),
  whatsapp: z.string().trim().max(32, 'O número é demasiado longo.').optional(),
}).superRefine(({ wantsWhatsApp, whatsapp }, context) => {
  if (!wantsWhatsApp) return
  const phone = whatsapp?.replace(/[\s().-]/g, '') ?? ''
  if (!/^\+?\d{7,15}$/.test(phone)) {
    context.addIssue({ code: 'custom', path: ['whatsapp'], message: 'Indica um número de WhatsApp válido.' })
  }
})

export type NewsletterSubscription = z.infer<typeof newsletterSubscriptionSchema>
