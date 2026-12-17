import { HomeCatalogueCard } from '@/features/public/home/components/HomeCatalogueCard'
import type { Scholarship } from '@/features/public/scholarships/types'

const coverageList = new Intl.ListFormat('pt-MZ', { type: 'conjunction' })

export function HomeScholarshipCard({ scholarship }: { scholarship: Scholarship }) {
  const coverage = [...new Set(scholarship.coverage.map((value) => value.trim().toLocaleLowerCase('pt-MZ')).filter(Boolean))]
    .slice(0, 2)
    .map((value) => value === 'propina' ? 'propinas' : value)
  const coverageText = coverageList.format(coverage)
  const benefit = scholarship.maxAmount > 0
    ? scholarship.amountRange
    : coverageText.charAt(0).toLocaleUpperCase('pt-MZ') + coverageText.slice(1)

  return (
    <HomeCatalogueCard
      to="/bolsas/$slug"
      slug={scholarship.id}
      title={scholarship.title}
      provider={scholarship.provider}
      logo={scholarship.providerLogoUrl}
      cover={scholarship.coverUrl}
      deadline={scholarship.deadline}
      metadata={benefit}
    />
  )
}
