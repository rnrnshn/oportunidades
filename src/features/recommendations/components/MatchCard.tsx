import { Link } from '@tanstack/react-router'
import { Bookmark, Calendar, ExternalLink, MapPin, Undo2, X } from 'lucide-react'

import { aboveCardLinkClass, Card, cardLinkClass } from '@/components/ui/card'
import type { Match } from '@/features/recommendations/api'
import { useBookmark } from '@/features/public/shared/use-bookmark'

interface MatchCardProps {
  match: Match
  pending: boolean
  onDismiss: () => void
  onRestore: () => void
}

const deadlineFormat = new Intl.DateTimeFormat('pt-PT', { day: 'numeric', month: 'short', year: 'numeric' })

export function MatchCard({ match, pending, onDismiss, onRestore }: MatchCardProps) {
  const { item } = match
  const external = item.kind === 'external'
  const { bookmarked, toggleBookmark } = useBookmark(`${external ? 'external' : 'opportunity'}:${item.id}`)
  const location = item.is_remote ? [item.location, 'Remoto'].filter(Boolean).join(' · ') : item.location
  const titleClass = `rounded hover:text-[#0049af] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0049af] transition-colors duration-150 ease-out ${cardLinkClass}`
  const iconButton = `${aboveCardLinkClass} flex size-11 shrink-0 items-center justify-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0049af] transition-colors duration-150 ease-out disabled:opacity-50`

  return (
    <Card className="relative overflow-hidden rounded-xl border border-[#8a8a8a] bg-white p-4 shadow-none">
      <article className="flex flex-col gap-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="mb-1 line-clamp-1 text-sm font-semibold leading-5 text-[#3f3f3f]">
              {item.organization || 'Empresa não indicada'}
              {external ? <span className="font-medium text-[#656565]"> · Encontrado na web · não verificado</span> : null}
            </p>
            <h3 className="line-clamp-2 text-base font-bold leading-5 text-[#262626]">
              {external && item.url ? (
                <a href={item.url} target="_blank" rel="noreferrer" className={titleClass}>
                  {item.title}
                  <ExternalLink className="ml-1 inline size-4 align-text-bottom" aria-hidden="true" />
                  <span className="sr-only"> (abre o anúncio original noutro separador)</span>
                </a>
              ) : (
                <Link to="/oportunidades/$slug" params={{ slug: item.slug ?? item.id }} className={titleClass}>
                  {item.title}
                </Link>
              )}
            </h3>
          </div>
          <div className="flex shrink-0">
            <button type="button" aria-pressed={bookmarked} aria-label={`${bookmarked ? 'Remover dos guardados' : 'Guardar'} ${item.title}`} onClick={toggleBookmark} className={`${iconButton} text-[#c75100] hover:bg-[#fff2d3]`}>
              <Bookmark className={`size-5 ${bookmarked ? 'fill-current' : ''}`} aria-hidden="true" />
            </button>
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
