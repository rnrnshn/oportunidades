import { Link } from '@tanstack/react-router'
import { useEffect, useId, useRef } from 'react'
import type { UseFormRegisterReturn } from 'react-hook-form'

import { Button } from '@/components/ui/button'
import { Input, listingFieldLabelClass, listingFieldsClass } from '@/components/ui/input'
import { useNewsletterSubscription } from '@/features/newsletter/hooks/use-newsletter-subscription'

export function NewsletterSignup() {
  const id = useId()
  const { form, wantsWhatsApp, submit, isPending, isSuccess, isError } = useNewsletterSubscription()
  const { errors } = form.formState
  const confirmationRef = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    if (isSuccess) confirmationRef.current?.focus()
  }, [isSuccess])

  return (
    <section aria-labelledby={id} className={`bg-info ${listingFieldsClass}`}>
      <div className="mx-auto grid max-w-6xl gap-6 px-5 py-8 sm:px-6 md:py-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.45fr)] lg:items-start lg:gap-8">
        <div className="flex items-center gap-4">
          <img src="/newsletter-envelope-3d.png" alt="" width={96} height={96} loading="lazy" className="size-16 shrink-0 object-contain sm:size-24" />
          <div>
            <h2 id={id} className="text-xl font-bold leading-tight text-navy sm:text-2xl">Newsletter da Oportunidades</h2>
            <p className="mt-2 text-sm leading-5 text-[#525252]">Recebe novidades por email sobre empregos, estágios e bolsas.</p>
          </div>
        </div>

        <div>
          <div role="status" className="text-sm font-semibold text-navy">
            {isSuccess ? <p ref={confirmationRef} tabIndex={-1} className="w-fit py-3 focus:outline-2 focus:outline-offset-2 focus:outline-brand">Inscrição registada.</p> : null}
          </div>
          {!isSuccess && (
            <form onSubmit={submit} noValidate aria-busy={isPending} className="grid items-start gap-x-3 gap-y-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_auto]">
              <SignupField label="Nome" id={`${id}-name`} type="text" autoComplete="name" maxLength={120} field={form.register('name')} error={errors.name?.message} />
              <SignupField label="Email" id={`${id}-email`} type="email" autoComplete="email" maxLength={254} field={form.register('email')} error={errors.email?.message} />

              <label className="inline-flex min-h-11 w-fit cursor-pointer items-center gap-2 text-sm text-navy sm:col-span-3">
                <input type="checkbox" className="size-5 rounded accent-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand" {...form.register('wantsWhatsApp')} />
                Também por WhatsApp
              </label>
              {wantsWhatsApp && (
                <div className="sm:col-span-3 sm:max-w-xs">
                  <SignupField label="Número de WhatsApp" id={`${id}-whatsapp`} type="tel" autoComplete="tel" maxLength={32} placeholder="+258" field={form.register('whatsapp')} error={errors.whatsapp?.message} />
                </div>
              )}
              <Button type="submit" disabled={isPending} className="min-h-11 w-full sm:col-start-3 sm:row-start-1 sm:mt-7 sm:w-auto">
                {isPending ? 'A inscrever…' : 'Inscrever-me'}
              </Button>
              {isError && <p role="alert" className="text-sm text-[#b42318] sm:col-span-3">Não foi possível registar a inscrição. Tenta novamente.</p>}
              <Link to="/privacidade" hash="pedidos-de-privacidade" className="inline-flex min-h-11 w-fit items-center text-xs sm:col-span-3 text-[#525252] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-brand">
                Privacidade e cancelamento da inscrição
              </Link>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}

interface SignupFieldProps {
  label: string
  id: string
  type: 'text' | 'email' | 'tel'
  autoComplete: string
  maxLength: number
  field: UseFormRegisterReturn
  error?: string
  placeholder?: string
}

function SignupField({ label, id, type, autoComplete, maxLength, field, error, placeholder }: SignupFieldProps) {
  return (
    <div className={listingFieldLabelClass}>
      <label htmlFor={id}>{label}</label>
      <Input id={id} type={type} autoComplete={autoComplete} maxLength={maxLength} placeholder={placeholder} required aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined} className="font-normal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand" {...field} />
      {error && <p id={`${id}-error`} className="font-normal text-[#b42318]">{error}</p>}
    </div>
  )
}
