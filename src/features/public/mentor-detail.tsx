import { useQuery } from '@tanstack/react-query'
import { Link, useLoaderData } from '@tanstack/react-router'
import { ArrowLeft } from 'lucide-react'

import SiteFooter from '@/components/SiteFooter'
import { getMentors } from '@/features/public/mentorship/api'
import { MentorProfile } from '@/features/public/mentorship/components/MentorProfile'

export function MentorDetailPage() {
  const mentor = useLoaderData({ from: '/mentoria/$slug' })
  const { data: mentors = [] } = useQuery({ queryKey: ['mentors'], queryFn: getMentors })

  return (
    <main className="bg-white text-navy">
      <MentorProfile key={mentor.id} mentor={mentor} candidates={mentors} backLink={<BackLink />} />
      <SiteFooter />
    </main>
  )
}

function BackLink() {
  return <Link to="/mentoria" className="inline-flex min-h-11 items-center gap-2 rounded-lg text-sm font-semibold text-brand hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"><ArrowLeft className="size-4" aria-hidden="true" />Voltar aos mentores</Link>
}
