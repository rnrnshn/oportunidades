import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { BadgeCheck, Bookmark, Building2, Calendar, ChevronDown, ExternalLink, MapPin, Undo2, X } from 'lucide-react'

import { aboveCardLinkClass, Card, cardLinkClass } from '@/components/ui/card'
import { trackEvent, type CompanyMatch, type Match } from '@/features/job-search/api'
import { useBookmark } from '@/features/public/shared/use-bookmark'
import { cn } from '@/lib/utils'

const deadlineFormat = new Intl.DateTimeFormat('pt-PT', { day: 'numeric', month: 'short', year: 'numeric' })

const titleClass = 'rounded hover:text-[#0049af] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0049af] transition-colors duration-150 ease-out'
const iconButton = `${aboveCardLinkClass} flex size-11 shrink-0 items-center justify-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0049af] transition-colors duration-150 ease-out disabled:opacity-50`

function BookmarkButton({ bookmarkKey, title }: { bookmarkKey: string; title: string }) {
  const { bookmarked, toggleBookmark } = useBookmark(bookmarkKey)
  return (
    <button type="button" aria-pressed={bookmarked} aria-label={`${bookmarked ? 'Remover dos guardados' : 'Guardar'} ${title}`} onClick={toggleBookmark} className={`${iconButton} text-[#c75100] hover:bg-[#fff2d3]`}>
      <Bookmark className={cn('size-5', bookmarked && 'fill-current')} aria-hidden="true" />
    </button>
  )
}

interface VacancyCardProps {
  match: Match
  pending: boolean
  onDismiss: () => void
  onRestore: () => void
}

// A matched vacancy. External vacancies open the original advert (apply_clicked); catalogue ones open our page.
export function VacancyCard({ match, pending, onDismiss, onRestore }: VacancyCardProps) {
  const { item } = match
  const external = item.kind === 'external'
  const location = item.is_remote ? [item.location, 'Remoto'].filter(Boolean).join(' · ') : item.location

  return (
    <Card className="relative overflow-hidden rounded-xl border border-[#8a8a8a] bg-white p-4 shadow-none">
      <article className="flex flex-col gap-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="mb-1 flex flex-wrap items-center gap-x-2 text-sm font-semibold leading-5 text-[#3f3f3f]">
              <span className="line-clamp-1">{item.organization || 'Empresa não indicada'}</span>
              {item.partner ? (
                <span className="inline-flex items-center gap-1 rounded-md bg-[#e6f0ff] px-1.5 text-xs font-semibold text-brand">
                  <BadgeCheck className="size-3.5" aria-hidden="true" />
                  Verificada · parceiro
                </span>
              ) : null}
              {external ? <span className="font-medium text-[#656565]">Encontrada na web · não verificada</span> : null}
            </p>
            <h3 className="line-clamp-2 text-base font-bold leading-5 text-[#262626]">
              {external && item.url ? (
                <a href={item.url} target="_blank" rel="noreferrer" className={`${titleClass} ${cardLinkClass}`} onClick={() => trackEvent('apply_clicked', 'external', item.id)}>
                  {item.title}
                  <ExternalLink className="ml-1 inline size-4 align-text-bottom" aria-hidden="true" />
                  <span className="sr-only"> (abre o anúncio original noutro separador)</span>
                </a>
              ) : (
                <Link to="/oportunidades/$slug" params={{ slug: item.slug ?? item.id }} className={`${titleClass} ${cardLinkClass}`} onClick={() => trackEvent('result_opened', 'opportunity', item.id)}>
                  {item.title}
                </Link>
              )}
            </h3>
          </div>
          <div className="flex shrink-0">
            <BookmarkButton bookmarkKey={`${external ? 'external' : 'opportunity'}:${item.id}`} title={item.title} />
            {match.status === 'dismissed' ? (
              <button type="button" disabled={pending} aria-label={`Repor ${item.title}`} onClick={onRestore} className={`${iconButton} text-navy hover:bg-[#f3f5f7]`}>
                <Undo2 className="size-5" aria-hidden="true" />
              </button>
            ) : (
              <button type="button" disabled={pending} aria-label={`Dispensar ${item.title}`} onClick={onDismiss} className={`${iconButton} text-[#525252] hover:bg-[#f3f5f7]`}>
                <X className="size-5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
        <p className="text-sm leading-6 text-[#262626]">{match.reason}</p>
        <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm leading-5 text-[#656565]">
          {location ? (
            <span className="inline-flex items-center gap-1">
              <MapPin className="size-4" aria-hidden="true" />
              {location}
            </span>
          ) : null}
          {item.deadline ? (
            <span className="inline-flex items-center gap-1">
              <Calendar className="size-4" aria-hidden="true" />
              Prazo: {deadlineFormat.format(new Date(item.deadline))}
            </span>
          ) : null}
          {match.status === 'new' ? <span className="rounded-md bg-[#e5f5ec] px-2 text-xs font-semibold text-[#176b3a]">Nova</span> : null}
        </div>
      </article>
    </Card>
  )
}

interface CompanyCardProps {
  company: CompanyMatch
  pending: boolean
  onDismiss: () => void
  onRestore: () => void
}

// A company that has been hiring in the student's areas. The copy describes fit, never a hiring promise.
// There is no company bookmark: each open vacancy can be saved on its own.
export function CompanyCard({ company, pending, onDismiss, onRestore }: CompanyCardProps) {
  const [open, setOpen] = useState(false)
  const listId = `company-${company.id}-vacancies`

  return (
    <Card className="rounded-xl border border-[#8a8a8a] bg-white p-4 shadow-none">
      <article className="flex flex-col gap-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <Building2 className="mt-0.5 size-5 shrink-0 text-brand" aria-hidden="true" />
            <div className="min-w-0">
              <h3 className="text-base font-bold leading-5 text-[#262626]">{company.name}</h3>
              <p className="mt-1 text-sm font-medium text-[#656565]">{company.agency ? 'Agência de recrutamento' : 'Tem contratado na tua área'}</p>
            </div>
          </div>
          {company.status === 'dismissed' ? (
            <button type="button" disabled={pending} aria-label={`Repor ${company.name}`} onClick={onRestore} className={`${iconButton} text-navy hover:bg-[#f3f5f7]`}>
              <Undo2 className="size-5" aria-hidden="true" />
            </button>
          ) : (
            <button type="button" disabled={pending} aria-label={`Dispensar ${company.name}`} onClick={onDismiss} className={`${iconButton} text-[#525252] hover:bg-[#f3f5f7]`}>
              <X className="size-5" aria-hidden="true" />
            </button>
          )}
        </div>
        <p className="text-sm leading-6 text-[#262626]">{company.reason}</p>
        {company.vacancies.length > 0 ? (
          <div>
            <button
              type="button"
              aria-expanded={open}
              aria-controls={listId}
              onClick={() => {
                if (!open) trackEvent('result_opened', 'company', company.id)
                setOpen((value) => !value)
              }}
              className="inline-flex min-h-11 items-center gap-1 rounded-lg text-sm font-semibold text-brand hover:underline"
            >
              {company.vacancies.length === 1 ? 'Ver a vaga aberta' : `Ver ${company.vacancies.length} vagas abertas`}
              <ChevronDown className={cn('size-4 transition-transform duration-150', open && 'rotate-180')} aria-hidden="true" />
            </button>
            {open ? (
              <ul id={listId} className="mt-1 divide-y divide-[#d7dce3] border-y border-[#d7dce3]">
                {company.vacancies.map((vacancy) => (
                  <li key={vacancy.id} className="flex items-center justify-between gap-3 py-2">
                    <a href={vacancy.url} target="_blank" rel="noreferrer" onClick={() => trackEvent('apply_clicked', 'external', vacancy.id)} className={`${titleClass} text-sm font-semibold text-[#262626]`}>
                      {vacancy.title}
                      <ExternalLink className="ml-1 inline size-3.5 align-text-bottom" aria-hidden="true" />
                      <span className="sr-only"> (abre o anúncio original noutro separador)</span>
                    </a>
                    <BookmarkButton bookmarkKey={`external:${vacancy.id}`} title={vacancy.title} />
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : (
          <p className="text-sm text-[#656565]">Sem vagas abertas neste momento.</p>
        )}
      </article>
    </Card>
  )
}
