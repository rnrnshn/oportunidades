import { BriefcaseBusiness, GraduationCap } from 'lucide-react'

import { CatalogueCard } from '@/features/public/shared/CatalogueCard'
import { parseDate } from '@/lib/utils'
import type { Opportunity } from '@/features/public/opportunities/types'

const TYPE_LABELS: Record<string, string> = {
  bolsa: 'Bolsa',
  estagio: 'Estágio',
  emprego: 'Emprego',
  intercambio: 'Intercâmbio',
  workshop: 'Workshop',
  competicao: 'Competição',
}

export function OpportunityCard({ opportunity }: { opportunity: Opportunity }) {
  const isVacancy = opportunity.type === 'emprego' || opportunity.type === 'estagio'
  const isScholarship = opportunity.type === 'bolsa'
  const location = opportunity.isRemote
    ? [opportunity.location, 'Remoto'].filter(Boolean).join(' · ')
    : opportunity.location || opportunity.country

  const publishedDays = opportunity.publishedAt ? Math.floor((Date.now() - parseDate(opportunity.publishedAt).getTime()) / 86_400_000) : null
  const isNew = opportunity.type === 'emprego' && publishedDays !== null && publishedDays >= 0 && publishedDays <= 7

  return (
    <CatalogueCard
      to={isScholarship ? '/bolsas/$slug' : '/oportunidades/$slug'}
      slug={opportunity.slug}
      bookmarkKey={`opportunity:${opportunity.id}`}
      title={opportunity.title}
      provider={opportunity.entityName}
      providerLogoUrl={opportunity.providerLogoUrl}
      location={location}
      deadline={opportunity.deadline}
      detailLabel={isScholarship ? 'Ver detalhes da bolsa' : isVacancy ? 'Ver detalhes da vaga' : 'Ver detalhes'}
      metadata={(
        <>
          {isVacancy && opportunity.contractType && <span className="inline-flex items-center gap-1"><BriefcaseBusiness className="size-4" aria-hidden="true" />{opportunity.contractType}</span>}
          {isNew && <span className="rounded-md bg-[#e5f5ec] px-2 text-xs font-semibold text-[#176b3a]">Nova</span>}
          {!isVacancy && <span className="inline-flex items-center gap-1"><GraduationCap className="size-4" aria-hidden="true" />{TYPE_LABELS[opportunity.type] ?? opportunity.type}</span>}
        </>
      )}
    />
  )
}
