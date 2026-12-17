import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useForm, useWatch } from 'react-hook-form'

import { subscribeToNewsletter } from '@/features/newsletter/api/subscribe'
import { newsletterSubscriptionSchema, type NewsletterSubscription } from '@/features/newsletter/schemas/subscription'

export function useNewsletterSubscription() {
  const form = useForm<NewsletterSubscription>({
    resolver: zodResolver(newsletterSubscriptionSchema),
    defaultValues: { name: '', email: '', wantsWhatsApp: false, whatsapp: '' },
    shouldUnregister: true,
  })
  const wantsWhatsApp = useWatch({ control: form.control, name: 'wantsWhatsApp' })
  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: subscribeToNewsletter,
    onSuccess: () => form.reset(),
  })

  return { form, wantsWhatsApp, submit: form.handleSubmit((values) => mutate(values)), isPending, isSuccess, isError }
}
