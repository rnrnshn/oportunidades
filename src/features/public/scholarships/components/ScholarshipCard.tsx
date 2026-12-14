import { CircleDollarSign } from 'lucide-react'

import { CatalogueCard } from '@/features/public/shared/CatalogueCard'
import type { Scholarship } from '@/features/public/scholarships/types'

export function ScholarshipCard({ scholarship }: { scholarship: Scholarship }) {
  return (
    <CatalogueCard
      to="/bolsas/$slug"
      slug={scholarship.id}
      bookmarkKey={`scholarship:${scholarship.recordId ?? scholarship.id}`}
      title={scholarship.title}
      provider={scholarship.provider}
      providerLogoUrl={scholarship.providerLogoUrl}
      location={scholarship.location}
      deadline={scholarship.deadline}
      detailLabel="Ver detalhes da bolsa"
      metadata={scholarship.maxAmount > 0 && (
        <span className="inline-flex items-center gap-1">
          <CircleDollarSign className="size-4" aria-hidden="true" />
          {scholarship.amountRange}
        </span>
      )}
    />
  )
}
