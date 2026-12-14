import { Building2 } from 'lucide-react'

import { CatalogueCard } from '@/features/public/shared/CatalogueCard'
import type { University } from '@/features/public/universities/types'

export function UniversityCard({ university }: { university: University }) {
  const location = university.location?.toLowerCase().includes(university.country.toLowerCase())
    ? university.location
    : [university.location, university.country].filter(Boolean).join(', ')

  return (
    <CatalogueCard
      to="/universities/$slug"
      slug={university.id}
      title={university.name}
      providerLogoUrl={university.logoUrl}
      location={location}
      deadline={university.deadline}
      deadlineLabel="Admissões até"
      detailLabel="Ver universidade"
      metadata={<span className="inline-flex items-center gap-1"><Building2 className="size-4" aria-hidden="true" />{university.type}</span>}
    />
  )
}
