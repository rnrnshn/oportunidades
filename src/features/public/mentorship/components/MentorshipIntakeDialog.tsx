import { Link } from '@tanstack/react-router'
import { useEffect, useId, useRef } from 'react'
import { CalendarDays, CheckCircle2, Users, X } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Field } from '@/components/ui/field'
import { Input, listingFieldsClass } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { legalLinkClass } from '@/features/legal/LegalPage'
import { formatGroupSchedule, type GroupSession } from '@/features/public/mentorship/group-sessions'
import { useMentorshipIntake } from '@/features/public/mentorship/hooks/use-mentorship-intake'

const FIELD_FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue'

export type MentorshipIntake = { kind: 'mentor' } | { kind: 'group'; session: GroupSession }

export function MentorshipIntakeDialog({ intake, onClose }: { intake: MentorshipIntake; onClose: () => void }) {
  const session = intake.kind === 'group' ? intake.session : undefined
  const { form, submit, mutation } = useMentorshipIntake(session?.id)
  const { errors } = form.formState
  const id = useId()
  const titleRef = useRef<HTMLHeadingElement>(null)
  const title = session ? 'Pedir inscrição' : 'Candidatura a mentor'
  const successTitle = session ? 'Pedido de inscrição recebido' : 'Candidatura recebida'

  useEffect(() => {
    if (mutation.isSuccess) titleRef.current?.focus()
  }, [mutation.isSuccess])

  function dismiss() {
    if (!mutation.isPending) onClose()
  }

  return (
    <Dialog open onOpenChange={(open) => { if (!open) dismiss() }}>
      <DialogContent ariaLabelledby={`${id}-title`} className="max-h-[calc(100dvh-2rem)] overflow-y-auto p-5 sm:max-w-lg sm:p-7">
        <Button type="button" variant="ghost" size="icon" aria-label="Fechar janela" disabled={mutation.isPending} onClick={dismiss} className={`absolute right-3 top-3 ${FIELD_FOCUS}`}>
          <X aria-hidden="true" />
        </Button>
        <h2 id={`${id}-title`} ref={titleRef} tabIndex={-1} className="mb-4 pr-12 text-xl font-bold text-navy">
          {mutation.isSuccess ? successTitle : title}
        </h2>

        {mutation.isSuccess ? (
          <div className="space-y-5">
            <div role="status" className="flex items-start gap-3 rounded-xl bg-mint p-4 text-sm leading-6 text-navy">
              <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-[#176b3a]" aria-hidden="true" />
              <p>{session ? `O pedido para ${session.title} aguarda confirmação. O lugar fica garantido após a confirmação.` : 'A candidatura está pendente de revisão pela equipa de mentoria.'}</p>
            </div>
            <Button type="button" onClick={dismiss} className={`w-full sm:w-auto ${FIELD_FOCUS}`}>Concluir</Button>
          </div>
        ) : (
          <>
            {session && (
              <div className="mb-5 rounded-xl bg-info p-4">
                <p className="font-semibold text-navy">{session.title}</p>
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-sm text-[#525252]">
                  <span className="flex items-center gap-1.5"><CalendarDays className="size-4 shrink-0 text-brand" aria-hidden="true" /><time dateTime={session.starts_at}>{formatGroupSchedule(session)}</time></span>
                  <span className="flex items-center gap-1.5"><Users className="size-4 shrink-0 text-brand" aria-hidden="true" />{session.level}</span>
                </div>
              </div>
            )}
            <form noValidate onSubmit={submit} aria-busy={mutation.isPending} className={`space-y-4 ${listingFieldsClass}`}>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Nome completo" htmlFor={`${id}-name`} error={errors.name?.message}>
                  <Input id={`${id}-name`} autoComplete="name" required maxLength={120} aria-invalid={!!errors.name} aria-describedby={errors.name ? `${id}-name-error` : undefined} className={FIELD_FOCUS} {...form.register('name')} />
                </Field>
                <Field label="Email" htmlFor={`${id}-email`} error={errors.email?.message}>
                  <Input id={`${id}-email`} type="email" autoComplete="email" required maxLength={254} aria-invalid={!!errors.email} aria-describedby={errors.email ? `${id}-email-error` : undefined} className={FIELD_FOCUS} {...form.register('email')} />
                </Field>
              </div>
              {!session && (
                <>
                  <Field label="Em que área podes orientar?" htmlFor={`${id}-expertise`} error={errors.expertise?.message}>
                    <Input id={`${id}-expertise`} required maxLength={120} aria-invalid={!!errors.expertise} aria-describedby={errors.expertise ? `${id}-expertise-error` : undefined} className={FIELD_FOCUS} {...form.register('expertise')} />
                  </Field>
                  <Field label="Que experiência queres partilhar?" htmlFor={`${id}-experience`} error={errors.experience?.message}>
                    <Textarea id={`${id}-experience`} required rows={4} maxLength={1000} aria-invalid={!!errors.experience} aria-describedby={errors.experience ? `${id}-experience-error` : undefined} className={FIELD_FOCUS} {...form.register('experience')} />
                  </Field>
                </>
              )}
              <p className="text-sm leading-6 text-[#525252]">{session ? 'Usamos os teus dados para gerir a inscrição.' : 'Usamos os teus dados para avaliar a candidatura e entrar em contacto.'} <Link to="/privacidade" target="_blank" rel="noopener" className={legalLinkClass}>Política de Privacidade</Link>.</p>
              {mutation.isError && <p role="alert" className="text-sm text-[#b42318]">Não foi possível enviar o pedido. Tenta novamente.</p>}
              <Button type="submit" disabled={mutation.isPending} className={`w-full sm:w-auto ${FIELD_FOCUS}`}>
                {mutation.isPending ? 'A enviar…' : session ? 'Enviar pedido' : 'Enviar candidatura'}
              </Button>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
