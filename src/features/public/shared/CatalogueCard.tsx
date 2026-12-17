import type { ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { Bookmark, MapPin } from 'lucide-react'

import { aboveCardLinkClass, cardLinkClass, listingSurfaceClass, interactiveCardClass } from '@/components/ui/card'
import { CompanyLogo } from '@/features/public/opportunities/components/CompanyLogo'
import { useBookmark } from '@/features/public/shared/use-bookmark'
import { parseDate } from '@/lib/utils'

interface CatalogueCardProps {
  to?: '/oportunidades/$slug' | '/bolsas/$slug' | '/universities/$slug' | '/cursos/$slug'
  slug?: string
  bookmarkKey?: string
  title: string
  provider?: string
  providerLogoUrl?: string
  logoName?: string
  location?: string
  deadline?: string
  deadlineLabel?: string
  detailLabel?: string
  metadata?: ReactNode
  footerNote?: string
  renderLink?: (content: ReactNode, className: string) => ReactNode
  actions?: ReactNode
  description?: string
  footerAction?: ReactNode
  children?: ReactNode
}

export function CatalogueCard({ to, slug, bookmarkKey, title, provider, providerLogoUrl, logoName = provider ?? title, location, deadline, deadlineLabel = 'Candidaturas até', detailLabel, metadata, footerNote, renderLink, actions, description, footerAction, children }: CatalogueCardProps) {
  const href = to && slug ? { to, params: { slug } } : undefined
  const titleClass = `${cardLinkClass} hover:text-brand-blue hover:underline focus-visible:outline-none focus-visible:after:rounded-xl focus-visible:after:outline-solid focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-brand-blue`
  const date = deadline && parseDate(deadline, '23:59:59')
  const closed = date && date.getTime() < Date.now()
  return (
    <article data-catalogue-card className={`@container flex h-full w-full flex-col gap-4 overflow-hidden p-4 text-navy ${listingSurfaceClass} ${href || renderLink ? interactiveCardClass : ''}`}>
      <div className={`min-h-12 min-w-0 items-start gap-3 @sm:min-h-16 ${actions && bookmarkKey ? 'grid grid-cols-[auto_minmax(0,1fr)] @min-[18rem]:grid-cols-[auto_minmax(0,1fr)_auto]' : 'flex'}`}>
        <CompanyLogo name={logoName} src={providerLogoUrl} className="size-12 @sm:size-16" />
        <div className="min-w-0 flex-1">
          <h3 className="wrap-anywhere text-base font-bold leading-5">
            {renderLink ? renderLink(title, titleClass) : href ? <Link {...href} className={titleClass}>{title}</Link> : title}
          </h3>
          {provider && <p className="mt-1 wrap-anywhere text-sm font-medium leading-5 text-[#3f3f3f]">{provider}</p>}
          {(location || metadata) && (
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm leading-5 text-[#656565]">
              {location && <span className="inline-flex min-w-0 items-start gap-1"><MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true" /><span className="wrap-anywhere">{location}</span></span>}
              {metadata}
            </div>
          )}
        </div>
        {(bookmarkKey || actions) && (
          <div className={`flex shrink-0 items-center gap-1 ${actions && bookmarkKey ? 'col-start-2 justify-self-end @min-[18rem]:col-start-3' : ''}`}>
            {bookmarkKey && <CatalogueBookmark bookmarkKey={bookmarkKey} title={title} />}
            {actions}
          </div>
        )}
      </div>
      {description && <p className="wrap-anywhere text-sm leading-6 text-[#525252]">{description}</p>}
      {((href || renderLink) && detailLabel || date || footerNote || footerAction) && (
        <div className="mt-auto flex min-h-11 flex-wrap items-center justify-between gap-x-3 gap-y-1">
          {href && detailLabel && (
            <Link {...href} tabIndex={-1} className={`${aboveCardLinkClass} inline-flex min-h-11 items-center text-sm font-semibold text-brand-blue hover:underline`}>
              {detailLabel}<span className="sr-only"> — {title}</span>
            </Link>
          )}
          {renderLink && detailLabel && <span aria-hidden="true" className="inline-flex min-h-11 items-center text-sm font-semibold text-brand-blue group-hover/card:underline">{detailLabel}</span>}
          {footerAction}
          {footerNote && <span className="text-sm font-semibold">{footerNote}</span>}
          {date && (
            <time dateTime={deadline} className="rounded-lg bg-info px-3 py-2 text-sm font-medium text-navy">
              {closed ? 'Prazo encerrado em' : deadlineLabel} {date.toLocaleDateString('pt-MZ', { day: 'numeric', month: 'short', year: 'numeric' })}
            </time>
          )}
        </div>
      )}
      {children}
    </article>
  )
}

export function CatalogueBookmark({ bookmarkKey, title }: { bookmarkKey: string; title: string }) {
  const { bookmarked, toggleBookmark } = useBookmark(bookmarkKey)
  return (
    <button
      type="button"
      aria-pressed={bookmarked}
      aria-label={`Guardar ${title}`}
      onClick={toggleBookmark}
      className={`${aboveCardLinkClass} grid size-11 shrink-0 place-items-center rounded-lg text-brand-blue hover:bg-info focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue`}
    >
      <Bookmark className={`size-5 ${bookmarked ? 'fill-current' : ''}`} aria-hidden="true" />
    </button>
  )
}
