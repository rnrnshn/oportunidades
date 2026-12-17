import { Link } from '@tanstack/react-router'
import { ArrowRight, GraduationCap } from 'lucide-react'
import { useState, type ReactNode } from 'react'

import { cardImageZoomClass, cardLinkClass, interactiveCardClass, listingSurfaceClass } from '@/components/ui/card'
import { CompanyLogo } from '@/features/public/opportunities/components/CompanyLogo'
import { parseDate } from '@/lib/utils'

interface HomeCatalogueCardProps {
  to: '/bolsas/$slug' | '/oportunidades/$slug'
  slug: string
  title: string
  provider: string
  logo?: string
  cover?: string
  deadline?: string
  metadata?: string
  badge?: ReactNode
}

export const homeCatalogueGridClass = 'mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4'

export function HomeCatalogueCard({ to, slug, title, provider, logo, cover, deadline, metadata, badge }: HomeCatalogueCardProps) {
  const [failedCover, setFailedCover] = useState<string>()
  const date = deadline && parseDate(deadline)

  return (
    <article data-home-catalogue-card className={`flex h-full w-full flex-col overflow-hidden ${listingSurfaceClass} ${interactiveCardClass}`}>
      <div className="overflow-hidden">
        {cover && cover !== failedCover ? (
          <img src={cover} alt="" width={640} height={280} loading="lazy" onError={() => setFailedCover(cover)} className={`aspect-[16/7] w-full object-cover ${cardImageZoomClass}`} />
        ) : (
          <div aria-hidden="true" className="grid aspect-[16/7] w-full place-items-center bg-info">
            <GraduationCap className="size-8 text-brand-blue" strokeWidth={1.5} />
          </div>
        )}
      </div>
      {badge && <div className="absolute right-3 top-3">{badge}</div>}
      <div className="flex min-h-40 flex-1 flex-col gap-2 p-4">
        <h3 className="text-base font-bold leading-snug text-navy">
          <Link to={to} params={{ slug }} className={`${cardLinkClass} flex min-h-11 items-start gap-2 hover:text-brand-blue focus-visible:outline-none focus-visible:after:rounded-xl focus-visible:after:outline-solid focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-brand-blue`}>
            <span className="min-w-0 flex-1 wrap-anywhere">{title}</span>
            <ArrowRight className="mt-0.5 size-4 shrink-0 text-brand-blue" aria-hidden="true" />
          </Link>
        </h3>
        <p className="flex items-center gap-2 text-sm text-[#525252]">
          <CompanyLogo name={provider} src={logo} className="size-8" />
          <span className="min-w-0 wrap-anywhere">{provider}</span>
        </p>
        <div className="mt-auto flex flex-wrap gap-x-3 gap-y-1 pt-2 text-xs leading-5 text-[#525252]">
          {metadata && <span>{metadata}</span>}
          {date && <time dateTime={deadline}>Até {date.toLocaleDateString('pt-MZ', { day: 'numeric', month: 'short' })}</time>}
        </div>
      </div>
    </article>
  )
}
