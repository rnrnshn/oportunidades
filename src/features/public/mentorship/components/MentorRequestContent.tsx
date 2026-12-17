import { Link } from '@tanstack/react-router'
import { useId } from 'react'
import { CheckCircle2 } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Field } from '@/components/ui/field'
import { fieldClass, listingFieldsClass } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { legalLinkClass } from '@/features/legal/LegalPage'
import { mentorErrorMessage, type Mentor } from '@/features/public/mentorship/api'
import type { useMentorRequest } from '@/features/public/mentorship/hooks/use-mentor-request'

const SELECT_CLASS = `${fieldClass} h-11 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue`

export function MentorRequestContent({
  mentor, request, onSignIn, onDone,
}: {
  mentor: Mentor
  request: ReturnType<typeof useMentorRequest>
  onSignIn: () => void
  onDone?: () => void
}) {
  const id = useId()

  if (request.isSuccess) {
    return (
      <div className="space-y-4">
        <div role="status" className="flex items-start gap-3 rounded-xl bg-mint p-4">
          <CheckCircle2 className="size-5 shrink-0 text-[#176b3a]" aria-hidden="true" />
          <p className="text-sm leading-6 text-navy">O pedido foi enviado a {mentor.name}. Aguarda a resposta para combinar a sessão.</p>
        </div>
        {onDone && <Button type="button" onClick={onDone} className="w-full sm:w-auto">Concluir</Button>}
      </div>
    )
  }

  if (request.userLoading) return <p role="status" className="text-sm text-[#525252]">A verificar a sessão…</p>

  if (!request.user) {
    return (
      <div className="space-y-4">
        <p className="text-sm leading-6 text-[#525252]">Inicia sessão para enviar o pedido.</p>
        <Button type="button" onClick={onSignIn} className="w-full sm:w-auto">Entrar</Button>
      </div>
    )
  }

  return (
    <form onSubmit={request.submit} className={`space-y-5 ${listingFieldsClass}`}>
      <div className={request.slots.length ? 'grid gap-4 sm:grid-cols-2' : undefined}>
        {request.slots.length > 0 && (
          <Field label="Horário preferido" htmlFor={`${id}-slot`}>
            <select id={`${id}-slot`} value={request.slot} onChange={(event) => request.setSlot(event.target.value)} className={SELECT_CLASS}>
              <option value="">A combinar</option>
              {request.slots.map((slot) => <option key={slot}>{slot}</option>)}
            </select>
          </Field>
        )}
        <Field label="Canal de conversa" htmlFor={`${id}-channel`}>
          <select id={`${id}-channel`} value={request.channel} onChange={(event) => request.setChannel(event.target.value)} className={SELECT_CLASS}>
            <option value="">Sem preferência</option>
            {request.channels.map((channel) => <option key={channel}>{channel}</option>)}
          </select>
        </Field>
      </div>
      <Field label="Sobre o que queres conversar?" htmlFor={`${id}-message`}>
        <Textarea id={`${id}-message`} required rows={4} value={request.message} onChange={(event) => request.setMessage(event.target.value)} className="focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue" />
      </Field>
      <p className="text-sm leading-6 text-[#525252]">Usamos os dados deste pedido para organizar a sessão com o mentor. <Link to="/privacidade" target="_blank" rel="noopener" className={legalLinkClass}>Política de Privacidade</Link>.</p>
      {request.error && <p role="alert" className="text-sm text-[#b42318]">{mentorErrorMessage(request.error)}</p>}
      <Button type="submit" disabled={request.isPending || !request.message.trim()} className="w-full sm:w-auto">
        {request.isPending ? 'A enviar…' : 'Enviar pedido'}
      </Button>
    </form>
  )
}
