import { Button } from '@/components/ui/button'
import { HomeCatalogueCard, homeCatalogueGridClass } from '@/features/public/home/components/HomeCatalogueCard'
import type { Opportunity } from '@/features/public/opportunities/types'
import { parseDate } from '@/lib/utils'
import { Link } from '@tanstack/react-router'

import { cardImages } from '../data'
import { SectionHeading } from './SectionHeading'

interface WorkOpportunitiesSectionProps {
  opportunities: Opportunity[]
}

export function WorkOpportunitiesSection({ opportunities }: WorkOpportunitiesSectionProps) {
  const visibleOpportunities = opportunities.slice(0, 4)
  if (visibleOpportunities.length === 0) return null

  return (
    <section className="relative bg-[#f7f9fc] py-[50px] after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:h-12 after:bg-linear-to-b after:from-transparent after:to-white" aria-labelledby="work-opportunities-title">
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-6 xl:px-0">
        <SectionHeading
          id="work-opportunities-title"
          title="Empregos e estágios"
        />

        <ul className={homeCatalogueGridClass}>
          {visibleOpportunities.map((opportunity, index) => (
            <li key={opportunity.id} className="flex">
              <HomeCatalogueCard
                to="/oportunidades/$slug"
                slug={opportunity.slug}
                title={opportunity.title}
                provider={opportunity.entityName}
                logo={opportunity.providerLogoUrl}
                cover={cardImages[(index + 1) % cardImages.length]}
                deadline={opportunity.deadline}
                metadata={getLocation(opportunity)}
                badge={isNew(opportunity.publishedAt) && <span className="rounded-md bg-[#e5f5ec] px-2 py-1 text-xs font-semibold text-[#176b3a]">Nova</span>}
              />
            </li>
          ))}
        </ul>

        <div className="mt-6 flex justify-center">
          <Button asChild className="bg-brand text-white shadow-none hover:bg-brand-dark">
            <Link to="/empregos">Ver empregos</Link>
          </Button>
        </div>
      </div>
    </section>
  )
}

function getLocation(opportunity: Opportunity) {
  if (opportunity.isRemote) return 'Remoto'
  return opportunity.location || opportunity.country
}

function isNew(publishedAt?: string) {
  if (!publishedAt) return false
  const elapsedDays = Math.floor((Date.now() - parseDate(publishedAt).getTime()) / 86_400_000)
  return elapsedDays >= 0 && elapsedDays <= 7
}
