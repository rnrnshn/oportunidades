import { useCatalogueCounts } from '@/features/public/launch-inventory'

import { mockCatalogueStats } from '../mock-data'

const STATS = [
  { key: 'scholarships', label: 'Bolsas abertas', one: 'Bolsa aberta' },
  { key: 'courses', label: 'Cursos e programas', one: 'Curso ou programa' },
  { key: 'universities', label: 'Universidades no catálogo', one: 'Universidade no catálogo' },
] as const

export function CommunitySection() {
  const { data } = useCatalogueCounts()
  const liveStats = STATS.flatMap(({ key, label, one }) => {
    const value = data?.[key]
    return value ? [{ label: value === 1 ? one : label, value }] : []
  })
  const stats = liveStats.length > 0 ? liveStats : import.meta.env.DEV ? mockCatalogueStats : []
  if (stats.length === 0) return null

  return (
    <section className="bg-[#f5f9ff]" aria-label="Catálogo da Oportunidades">
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-6 xl:px-0">
        <dl className={`grid divide-y divide-[#dbe5f2] py-3 sm:divide-x sm:divide-y-0 sm:py-7 ${stats.length === 3 ? 'sm:grid-cols-3' : stats.length === 2 ? 'sm:grid-cols-2' : ''}`}>
          {stats.map((stat) => (
            <div key={stat.label} className="flex items-baseline gap-4 py-4 sm:flex-col sm:items-start sm:gap-1 sm:px-8 sm:py-0 first:sm:pl-0 last:sm:pr-0">
              <dt className="order-2 text-sm font-medium leading-5 text-[#4f5c7c] sm:text-base">
                {stat.label}
              </dt>
              <dd className="order-1 min-w-14 text-4xl font-semibold leading-none tracking-tight text-brand tabular-nums md:text-5xl">
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
