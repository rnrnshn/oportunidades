import { ArrowLeft, Copy } from 'lucide-react'
import { useId, useRef, useState } from 'react'

import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import type { JobMatch } from '@/features/public/job-matches/match'

interface JobMatchMessagePanelProps {
  match: JobMatch
  message: string | undefined
  onMessageChange: (message: string) => void
  onBack: () => void
}

const FOCUS_CLASS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue'

export function JobMatchMessagePanel({ match, message, onMessageChange, onBack }: JobMatchMessagePanelProps) {
  const { job, evidence } = match
  const contactName = job.contact_name?.trim()
  const recipient = [contactName, job.contact_email?.trim()].filter(Boolean).join(' · ')
  const initialMessage = [
    contactName ? `Olá, ${contactName}.` : `Olá, equipa da ${job.entity_name}.`,
    `Gostaria de apresentar a minha candidatura à vaga de ${job.title}.${evidence.length ? ` A minha experiência inclui trabalho relacionado com ${evidence.slice(0, 2).join(' e ')}.` : ''}`,
    'Fico disponível para partilhar o meu CV e conversar sobre a vaga.',
    'Obrigado pela atenção.',
  ].join('\n\n')
  const draft = message ?? initialMessage
  const [copyStatus, setCopyStatus] = useState<{ jobId: string; draft: string; text: string }>()
  const status = copyStatus?.jobId === job.id && copyStatus.draft === draft ? copyStatus.text : ''
  const editor = useRef<HTMLTextAreaElement>(null)
  const inputId = useId()

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(draft)
      setCopyStatus({ jobId: job.id, draft, text: 'Mensagem copiada.' })
    } catch {
      const field = editor.current
      if (field?.dataset.jobId === job.id && field.value === draft) {
        field.focus()
        field.select()
      }
      setCopyStatus({ jobId: job.id, draft, text: 'Usa a opção Copiar do teu dispositivo para copiar o texto seleccionado.' })
    }
  }

  return (
    <section aria-labelledby="job-match-message-heading" className="min-w-0 bg-white">
      <Button type="button" variant="link" onClick={onBack} className={cn('-ml-1 px-1 has-[>svg]:px-1', FOCUS_CLASS)}>
        <ArrowLeft aria-hidden="true" /> Voltar aos detalhes
      </Button>
      <h2 id="job-match-message-heading" tabIndex={-1} className="mt-3 scroll-mt-24 text-xl font-semibold text-navy outline-none">Mensagem de apresentação</h2>
      <p className="mt-2 wrap-anywhere text-sm text-[#525252]">
        <span className="font-medium text-navy">{job.title}</span> · {job.entity_name}
      </p>
      {recipient && <p className="mt-1 wrap-anywhere text-sm text-[#525252]"><span className="font-medium">Destinatário</span> · {recipient}</p>}
      <label htmlFor={inputId} className="mb-2 mt-5 block text-sm font-medium text-navy">A tua mensagem</label>
      <Textarea
        id={inputId}
        name="mensagem"
        data-job-id={job.id}
        ref={editor}
        rows={8}
        value={draft}
        className="bg-white text-navy border-[#767676] hover:border-[#767676]"
        onChange={(event) => { onMessageChange(event.target.value); setCopyStatus(undefined) }}
      />
      <Button type="button" className={cn('mt-4', FOCUS_CLASS)} onClick={() => void copyMessage()} disabled={!draft.trim()}>
        <Copy aria-hidden="true" /> Copiar mensagem
      </Button>
      <p role="status" className={cn('text-sm text-[#525252]', status && 'mt-2')}>{status}</p>
    </section>
  )
}
