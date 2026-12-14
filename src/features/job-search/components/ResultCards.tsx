import { useId, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { BadgeCheck, ChevronDown, ExternalLink, Undo2, X } from 'lucide-react'

import { aboveCardLinkClass } from '@/components/ui/card'
import { trackEvent, type CompanyMatch, type Match } from '@/features/job-search/api'
import { CatalogueBookmark, CatalogueCard } from '@/features/public/shared/CatalogueCard'
import { cn } from '@/lib/utils'

interface ResultActions {
  pending: boolean
  onDismiss: () => void
  onRestore: () => void
}

function DismissAction({ title, dismissed, pending, onDismiss, onRestore }: ResultActions & { title: string; dismissed: boolean }) {
  const Icon = dismissed ? Undo2 : X
  const label = dismissed ? `Repor ${title}` : `Dispensar ${title}`
  return (
    <button type="button" disabled={pending} aria-label={label} title={label} onClick={dismissed ? onRestore : onDismiss} className={`${aboveCardLinkClass} grid size-11 shrink-0 place-items-center rounded-lg text-[#525252] hover:bg-info focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue disabled:opacity-50`}>
      <Icon className="size-5" aria-hidden="true" />
    </button>
  )
}

export function VacancyCard({ match, ...actions }: ResultActions & { match: Match }) {
  const { item } = match
  const external = item.kind === 'external'
  const externalUrl = external ? item.url : undefined
  const location = item.is_remote ? [item.location, 'Remoto'].filter(Boolean).join(' · ') : item.location

  return (
    <CatalogueCard
      title={item.title}
      provider={item.organization || 'Empresa não indicada'}
      providerLogoUrl={item.provider_logo_url ?? undefined}
      location={location}
      deadline={item.deadline ?? undefined}
      bookmarkKey={`${external ? 'external' : 'opportunity'}:${item.id}`}
      description={match.reason}
      detailLabel={externalUrl ? 'Ver anúncio original' : 'Ver detalhes da vaga'}
      renderLink={external && !externalUrl ? undefined : (title, className) => externalUrl ? (
        <a href={externalUrl} target="_blank" rel="noopener noreferrer" className={className} onClick={() => trackEvent('apply_clicked', 'external', item.id)}>
          {title}<ExternalLink className="ml-1 inline size-3.5 align-baseline" aria-hidden="true" />
          <span className="sr-only"> (abre o anúncio original noutro separador)</span>
        </a>
      ) : (
        <Link to="/oportunidades/$slug" params={{ slug: item.slug ?? item.id }} className={className} onClick={() => trackEvent('result_opened', 'opportunity', item.id)}>{title}</Link>
      )}
      metadata={(
        <>
          {item.partner && <span className="inline-flex items-center gap-1 rounded-md bg-info px-2 text-xs font-semibold text-brand-blue"><BadgeCheck className="size-3.5 shrink-0" aria-hidden="true" />Verificada · parceiro</span>}
          {external && <span>Encontrada na web · não verificada</span>}
          {match.status === 'new' && <span className="rounded-md bg-[#e5f5ec] px-2 text-xs font-semibold text-[#176b3a]">Nova</span>}
        </>
      )}
      actions={<DismissAction {...actions} title={item.title} dismissed={match.status === 'dismissed'} />}
    />
  )
}

export function CompanyCard({ company, ...actions }: ResultActions & { company: CompanyMatch }) {
  const [open, setOpen] = useState(false)
  const listId = useId()
  const hasVacancies = company.vacancies.length > 0

  return (
    <CatalogueCard
      title={company.name}
      provider={company.agency ? 'Agência de recrutamento' : 'Tem contratado na tua área'}
      logoName={company.name}
      description={company.reason}
      actions={<DismissAction {...actions} title={company.name} dismissed={company.status === 'dismissed'} />}
      footerAction={hasVacancies ? (
        <button
          type="button"
          aria-expanded={open}
          aria-controls={listId}
          onClick={() => {
            if (!open) trackEvent('result_opened', 'company', company.id)
            setOpen((value) => !value)
          }}
          className="inline-flex min-h-11 items-center gap-1 rounded-lg text-sm font-semibold text-brand-blue hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
        >
          {company.vacancies.length === 1 ? 'Ver a vaga aberta' : `Ver ${company.vacancies.length} vagas abertas`}
          <ChevronDown className={cn('size-4 motion-safe:transition-transform', open && 'rotate-180')} aria-hidden="true" />
        </button>
      ) : <p className="text-sm text-[#525252]">Sem vagas abertas neste momento.</p>}
    >
      {hasVacancies && (
        <ul id={listId} hidden={!open} className="divide-y divide-[var(--surface-border)] border-t border-[var(--surface-border)]">
          {company.vacancies.map((vacancy) => (
            <li key={vacancy.id} className="flex items-center justify-between gap-2 py-1">
              <a href={vacancy.url} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent('apply_clicked', 'external', vacancy.id)} className="inline-flex min-h-11 min-w-0 items-center gap-1 rounded text-sm font-semibold text-brand-blue hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue">
                <span className="wrap-anywhere">{vacancy.title}</span><ExternalLink className="size-3.5 shrink-0" aria-hidden="true" />
                <span className="sr-only"> (abre o anúncio original noutro separador)</span>
              </a>
              <CatalogueBookmark bookmarkKey={`external:${vacancy.id}`} title={vacancy.title} />
            </li>
          ))}
        </ul>
      )}
    </CatalogueCard>
  )
}
