import { Button } from '@/components/ui/button'
import { homeCatalogueGridClass } from '@/features/public/home/components/HomeCatalogueCard'
import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { getScholarships } from '@/features/public/scholarships/api/get-scholarships'
import { parseDate } from '@/lib/utils'
import { HomeScholarshipCard } from '@/features/public/home/components/HomeScholarshipCard'
import { SectionHeading } from './SectionHeading'
import { mockHomeScholarships } from '../mock-data'

export function ScholarshipSection() {
  const { data } = useQuery({ queryKey: ['scholarships', 'list'], queryFn: getScholarships })
  const source = data ?? (import.meta.env.DEV ? mockHomeScholarships : [])
  // Open scholarships with the nearest deadline first; the section hides when there are none.
  const scholarships = source
    .flatMap((item) => (item.deadline && parseDate(item.deadline, '23:59:59').getTime() >= Date.now() ? [{ ...item, deadline: item.deadline }] : []))
    .sort((a, b) => parseDate(a.deadline).getTime() - parseDate(b.deadline).getTime())
    .slice(0, 4)
  if (scholarships.length === 0) return null

  return (
    <section className="relative overflow-hidden bg-white py-[50px]" aria-labelledby="scholarships-title">
      <div className="relative mx-auto w-full max-w-6xl px-5 sm:px-6 xl:px-0">
        <SectionHeading
          id="scholarships-title"
          title="Bolsas de estudo"
        />

        <ul className={homeCatalogueGridClass}>
          {scholarships.map((scholarship) => (
            <li key={scholarship.id} className="flex">
              <HomeScholarshipCard scholarship={scholarship} />
            </li>
          ))}
        </ul>

        <div className="mt-5 flex justify-center">
          <Button asChild className="bg-brand px-6 text-sm font-semibold text-white shadow-none transition hover:bg-brand-dark">
            <Link to="/bolsas">Ver bolsas de estudo</Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
