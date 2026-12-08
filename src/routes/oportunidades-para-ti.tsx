import { createFileRoute } from '@tanstack/react-router'
import SiteFooter from '@/components/SiteFooter'
import { JobMatches } from '@/features/public/job-matches/JobMatches'

export const Route = createFileRoute('/oportunidades-para-ti')({
  component: JobMatchesPage,
  head: () => ({ meta: [
    { title: 'Oportunidades para ti | Oportunidades' },
    { name: 'description', content: 'Encontra vagas de emprego com base na tua experiência e nas tuas preferências.' },
  ] }),
})

function JobMatchesPage() {
  return (
    <>
      <JobMatches />
      <SiteFooter />
    </>
  )
}
