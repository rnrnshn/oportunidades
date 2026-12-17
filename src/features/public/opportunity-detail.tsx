import { isOpportunityOpen } from '@/features/public/opportunities/indexability'
import { useQuery } from '@tanstack/react-query'
import { Link, useLoaderData } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { BriefcaseBusiness, Clock3, ExternalLink, GraduationCap, Laptop } from 'lucide-react'

import SiteFooter from '@/components/SiteFooter'
import { OpportunityDetailLayout } from '@/components/layout/OpportunityDetailLayout'
import { Button } from '@/components/ui/button'
import { DetailBulletList, DetailSection, DetailSteps } from '@/components/ui/detail-content'
import { CompanyLogo } from '@/features/public/opportunities/components/CompanyLogo'
import { OpportunityCard } from '@/features/public/opportunities/components/OpportunityCard'
import { getOpportunitiesByType } from '@/features/public/opportunities/api'
import { ApplicationSafetyNotice, deadlineStatus, DetailBookmark, detailPrimaryActionClass, OpportunitySummaryCard, RelatedCatalogue } from '@/features/public/shared/OpportunityDetailContent'
import { ReportInformationDialog } from '@/features/public/shared/ReportInformationDialog'
import { useBookmark } from '@/features/public/shared/use-bookmark'
import { mockHomeWorkOpportunities } from '@/features/public/home/mock-data'
import { parseDate } from '@/lib/utils'

export function OpportunityDetailPage() {
  const opportunity = useLoaderData({ from: '/oportunidades/$slug' })
  const { bookmarked, toggleBookmark } = useBookmark(`opportunity:${opportunity.id}`)
  const deadline = opportunity.deadline ? parseDate(opportunity.deadline) : null
  const formattedDeadline = deadline?.toLocaleDateString('pt-MZ', { day: 'numeric', month: 'long', year: 'numeric' })
  const daysRemaining = deadline ? Math.ceil((deadline.getTime() - Date.now()) / 86_400_000) : null
  const isClosed = !isOpportunityOpen(opportunity)
  const location = [opportunity.location, opportunity.country, opportunity.is_remote ? 'Remoto' : null].filter(Boolean).join(' · ')
  const backPath = opportunity.type === 'emprego' ? '/empregos' : opportunity.type === 'estagio' ? '/estagios' : '/oportunidades'
  const backLabels = { '/empregos': 'Voltar aos empregos', '/estagios': 'Voltar aos estágios', '/oportunidades': 'Voltar às oportunidades' }
  const label = opportunity.type === 'emprego' ? 'vaga' : opportunity.type === 'estagio' ? 'estágio' : 'oportunidade'
  const detailFacts = opportunity.type === 'emprego' ? [
    { icon: <BriefcaseBusiness />, label: 'Contrato', value: opportunity.coverage[0] },
    { icon: <Laptop />, label: 'Modalidade', value: opportunity.coverage[1] },
    { icon: <GraduationCap />, label: 'Experiência', value: opportunity.coverage[2] },
  ].filter((item) => Boolean(item.value)) as Array<{ icon: ReactNode; label: string; value: string }> : []
  const { data: jobs = [] } = useQuery({ queryKey: ['opportunities', 'emprego'], queryFn: () => getOpportunitiesByType('emprego').catch(() => import.meta.env.DEV ? mockHomeWorkOpportunities.filter((item) => item.type === 'emprego') : []), enabled: opportunity.type === 'emprego' })
  const relatedJobs = opportunity.type === 'emprego'
    ? jobs.filter((item) => item.slug !== opportunity.slug).sort((a, b) => Number(b.area === opportunity.area) - Number(a.area === opportunity.area)).slice(0, 2)
    : []

  return (
    <>
      <OpportunityDetailLayout
        backLink={<Link to={backPath}>{backLabels[backPath]}</Link>}
        title={opportunity.title}
        organisation={opportunity.entity_name}
        organisationLogo={<CompanyLogo name={opportunity.entity_name} src={opportunity.provider_logo_url} />}
        context={<span className="inline-flex items-center gap-2"><Clock3 className="size-4" aria-hidden="true" />{deadlineStatus(isClosed, daysRemaining)}</span>}
        actions={(
          <>
            {isClosed ? (
              <Button asChild className={detailPrimaryActionClass}><Link to={backPath}>Ver oportunidades abertas</Link></Button>
            ) : opportunity.apply_url ? (
              <Button asChild className={detailPrimaryActionClass}>
                <a href={opportunity.apply_url} target="_blank" rel="noopener noreferrer">
                  {opportunity.external_url_label ?? 'Iniciar candidatura'}
                  <ExternalLink aria-hidden="true" /><span className="sr-only"> (abre noutro separador)</span>
                </a>
              </Button>
            ) : null}
            <DetailBookmark bookmarked={bookmarked} label={`Guardar ${label}`} onToggle={toggleBookmark} />
          </>
        )}
        summary={opportunity.description}
        summaryTitle={opportunity.type === 'estagio' ? 'Sobre o estágio' : `Sobre a ${label}`}
        overview={(
          <OpportunitySummaryCard title={`Resumo ${opportunity.type === 'estagio' ? 'do' : 'da'} ${label}`} facts={detailFacts} location={location} deadline={formattedDeadline}>
            <ReportInformationDialog entityName={opportunity.title} entityType={opportunity.type === 'estagio' ? 'este estágio' : `esta ${label}`} reportEntity={{ type: 'opportunity', id: opportunity.id }} />
          </OpportunitySummaryCard>
        )}
      >
        {opportunity.requirements ? <DetailSection title="Requisitos"><DetailBulletList value={opportunity.requirements} /></DetailSection> : null}
        {opportunity.eligibility ? <DetailSection title="Quem pode candidatar-se"><DetailBulletList value={opportunity.eligibility} /></DetailSection> : null}
        {opportunity.application_process ? <DetailSection title="Como candidatar-se"><DetailSteps value={opportunity.application_process} /></DetailSection> : null}
        <ApplicationSafetyNotice message="Não pagues para concorrer a uma vaga. Confirma a entidade antes de partilhares documentos pessoais." />
      </OpportunityDetailLayout>
      {relatedJobs.length > 0 && (
        <RelatedCatalogue title="Vagas semelhantes" allLink={<Link to="/empregos">Ver todos os empregos</Link>}>
          {relatedJobs.map((job) => <OpportunityCard key={job.id} opportunity={job} />)}
        </RelatedCatalogue>
      )}
      <SiteFooter />
    </>
  )
}
