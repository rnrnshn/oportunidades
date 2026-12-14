import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from '@tanstack/react-router'
import { ArrowLeft } from 'lucide-react'

import SiteFooter from '@/components/SiteFooter'
import { Button } from '@/components/ui/button'
import { ListingError } from '@/components/ui/listing-state'
import { MentorNotFoundError, getMentor, getMentors } from '@/features/public/mentorship/api'
import { MentorProfile } from '@/features/public/mentorship/components/MentorProfile'

export function MentorDetailPage() {
  const { slug } = useParams({ from: '/mentoria/$slug' })
  const { data: mentor, isLoading, error, refetch } = useQuery({ queryKey: ['mentor', slug], queryFn: () => getMentor(slug), retry: (count, err) => !(err instanceof MentorNotFoundError) && count < 2 })

  const { data: mentors = [] } = useQuery({ queryKey: ['mentors'], queryFn: getMentors })

  if (isLoading) return <Shell><p role="status" className="text-sm text-[#525252]">A carregar perfil…</p></Shell>
  if (error instanceof MentorNotFoundError) return <Shell><h1 className="text-2xl font-bold text-navy">Mentor não encontrado</h1><Button asChild className="mt-5"><Link to="/mentoria">Ver mentores</Link></Button></Shell>
  if (error || !mentor) return <Shell><ListingError onRetry={() => void refetch()} /></Shell>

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

function Shell({ children }: { children: React.ReactNode }) {
  return <main className="bg-white text-[#262626]"><div className="mx-auto max-w-6xl px-5 py-8 sm:px-6 md:py-12"><BackLink /><div className="mt-6">{children}</div></div><SiteFooter /></main>
}
