import { z } from 'zod'

import type { NewsletterSubscription } from '@/features/newsletter/schemas/subscription'
import { apiUrl } from '@/lib/api-client'

const subscriptionReceiptSchema = z.object({ data: z.object({ registered: z.literal(true) }) })

export async function subscribeToNewsletter(subscription: NewsletterSubscription) {
  const response = await fetch(apiUrl('/v1/newsletter/subscriptions'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...subscription,
      whatsapp: subscription.wantsWhatsApp ? subscription.whatsapp : undefined,
    }),
  })

  if (!response.ok) throw new Error('Não foi possível registar a inscrição. Tenta novamente.')
  subscriptionReceiptSchema.parse(await response.json())
}
