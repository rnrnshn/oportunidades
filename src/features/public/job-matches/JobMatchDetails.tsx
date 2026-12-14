import { Link } from '@tanstack/react-router'
import { ArrowLeft, ArrowRight, PencilLine } from 'lucide-react'
import type { Ref } from 'react'

import { Button } from '@/components/ui/button'
import { JobMatchMetadata } from '@/features/public/job-matches/JobMatchListItem'
import type { JobMatch } from '@/features/public/job-matches/match'
import { CompanyLogo } from '@/features/public/opportunities/components/CompanyLogo'
import { cn } from '@/lib/utils'

interface JobMatchDetailsProps {
  match: JobMatch
  headingId: string
  prepareRef: Ref<HTMLButtonElement>
  onBack: () => void
  onPrepare: () => void
}

const FOCUS_CLASS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue'
const PANEL_INSET = 'lg:px-6 xl:px-8'

export function JobMatchDetails({ match, headingId, prepareRef, onBack, onPrepare }: JobMatchDetailsProps) {
  const { job, reasons, check } = match
  const aboutCompany = textExcerpt(job.provider_description)
  const aboutJob = textExcerpt(job.description)
  const contact = [job.contact_name?.trim(), job.contact_email?.trim()].filter(Boolean).join(' · ')

  return (
    <>
      <header className={cn('pb-5 lg:pt-6 xl:pt-8', PANEL_INSET)}>
        <Button type="button" variant="link" onClick={onBack} className={cn('-ml-1 mb-3 px-1 has-[>svg]:px-1 lg:hidden', FOCUS_CLASS)}>
          <ArrowLeft aria-hidden="true" /> Voltar aos resultados
        </Button>

        <h2 id={headingId} tabIndex={-1} className="scroll-mt-24 wrap-anywhere text-2xl font-bold tracking-tight text-navy outline-none">
          {job.title}
        </h2>
        <p className="mt-2 flex items-center gap-2 font-medium text-[#525252]">
          <CompanyLogo name={job.entity_name} src={job.provider_logo_url} className="size-8" />
          <span className="min-w-0 wrap-anywhere">{job.entity_name}</span>
        </p>
        <div className="mt-3">
          <JobMatchMetadata job={job} />
        </div>
      </header>

      <div className={cn('border-t border-[var(--surface-border)] py-5 lg:py-6', PANEL_INSET)}>
        <div className="space-y-4">
          <div>
            <h3 className="text-base font-semibold">Por que combina contigo</h3>
            <ul className={cn('mt-2 space-y-2 wrap-anywhere text-sm leading-6 text-[#525252]', reasons.length > 1 && 'list-disc pl-5 marker:text-navy')}>
              {reasons.map((reason) => <li key={reason}>{reason}</li>)}
            </ul>
          </div>
          {check && (
            <div>
              <h3 className="text-base font-semibold">A confirmar</h3>
              <p className="mt-1 wrap-anywhere text-sm leading-6 text-[#525252]">{check}</p>
            </div>
          )}
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2">
          <Button asChild className={FOCUS_CLASS}>
            <Link to="/oportunidades/$slug" params={{ slug: job.slug }}>
              Ver anúncio <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
          <Button
            ref={prepareRef}
            type="button"
            variant="outline"
            className={cn('border-[var(--surface-border)] bg-white text-brand-blue shadow-none hover:bg-neutral-50 hover:text-brand-blue', FOCUS_CLASS)}
            onClick={onPrepare}
          >
            <PencilLine aria-hidden="true" /> Preparar mensagem
          </Button>
        </div>
      </div>

      {(aboutCompany || aboutJob || contact) && (
        <div className={cn('space-y-4 border-t border-[var(--surface-border)] pt-5 lg:pb-6 xl:pb-8', PANEL_INSET)}>
          {(aboutCompany || aboutJob) && (
            <div>
              <h3 className="text-sm font-semibold">{aboutCompany ? 'Sobre a empresa' : 'Sobre a vaga'}</h3>
              <p className="mt-1 wrap-anywhere text-sm leading-6 text-[#525252]">{aboutCompany || aboutJob}</p>
            </div>
          )}
          {contact && (
            <div>
              <h3 className="text-sm font-semibold">Contacto no anúncio</h3>
              <p className="mt-1 wrap-anywhere text-sm text-[#525252]">{contact}</p>
            </div>
          )}
        </div>
      )}
    </>
  )
}

function textExcerpt(value?: string) {
  const text = value?.replace(/<[^>]*>/g, ' ').replace(/&nbsp;|&#160;/gi, ' ').replace(/&amp;/gi, '&').replace(/\s+/g, ' ').trim()
  if (!text || text.length <= 240) return text
  const lastSpace = text.lastIndexOf(' ', 240)
  return `${text.slice(0, lastSpace > 0 ? lastSpace : 240)}…`
}
