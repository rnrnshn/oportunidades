import { isOpportunityOpen } from '@/features/public/opportunities/indexability'
import { useQuery } from '@tanstack/react-query'
import { Link, useLoaderData } from '@tanstack/react-router'
import { CheckCircle2, CircleDollarSign, Clock3, ExternalLink, GraduationCap, Languages, BookOpen } from 'lucide-react'

import SiteFooter from '@/components/SiteFooter'
import { OpportunityDetailLayout } from '@/components/layout/OpportunityDetailLayout'
import { Button } from '@/components/ui/button'
import { DetailBulletList, DetailSection, DetailSteps } from '@/components/ui/detail-content'
import { CompanyLogo } from '@/features/public/opportunities/components/CompanyLogo'
import { getScholarships } from '@/features/public/scholarships/api/get-scholarships'
import { ScholarshipCard } from '@/features/public/scholarships/components/ScholarshipCard'
import { ApplicationSafetyNotice, deadlineStatus, DetailBookmark, detailPrimaryActionClass, OpportunitySummaryCard, RelatedCatalogue } from '@/features/public/shared/OpportunityDetailContent'
import { ReportInformationDialog } from '@/features/public/shared/ReportInformationDialog'
import { useBookmark } from '@/features/public/shared/use-bookmark'
import { parseDate } from '@/lib/utils'

export function ScholarshipDetailPage() {
  const scholarship = useLoaderData({ from: '/bolsas/$slug' })
  const { bookmarked, toggleBookmark } = useBookmark(`scholarship:${scholarship.id}`)
  const deadline = scholarship.deadline ? parseDate(scholarship.deadline, '23:59:59') : null
  const now = Date.now()
  const daysRemaining = deadline ? Math.floor((deadline.getTime() - now) / 86_400_000) : null
  const isClosed = !isOpportunityOpen(scholarship)
  const deadlineLabel = deadline?.toLocaleDateString('pt-MZ', { day: 'numeric', month: 'long', year: 'numeric' })
  const location = scholarship.location?.toLowerCase().includes(scholarship.country.toLowerCase())
    ? scholarship.location
    : [scholarship.location, scholarship.country].filter(Boolean).join(' · ')
  const facts = [
    { icon: <CircleDollarSign />, label: 'Apoio financeiro', value: formatAmountRange(scholarship.amount_min, scholarship.amount_max, scholarship.amount_currency) },
    { icon: <GraduationCap />, label: 'Nível de estudo', value: scholarship.degree_level },
    { icon: <BookOpen />, label: 'Área de estudo', value: scholarship.program_area ?? scholarship.area },
    { icon: <Languages />, label: 'Idioma', value: scholarship.language },
  ].filter((fact): fact is typeof fact & { value: string } => Boolean(fact.value))
  const { data: scholarships = [] } = useQuery({ queryKey: ['scholarships', 'list'], queryFn: getScholarships })
  const field = scholarship.program_area ?? scholarship.area
  const related = scholarships
    .filter((item) => item.id !== scholarship.slug && (!item.deadline || parseDate(item.deadline, '23:59:59').getTime() >= now))
    .sort((a, b) => Number(b.field === field) - Number(a.field === field) || Number(b.level === scholarship.degree_level) - Number(a.level === scholarship.degree_level))
    .slice(0, 2)

  return (
    <>
      <OpportunityDetailLayout
        backLink={<Link to="/bolsas">Voltar às bolsas</Link>}
        title={scholarship.title}
        organisation={scholarship.entity_name}
        organisationLogo={<CompanyLogo name={scholarship.entity_name} src={scholarship.provider_logo_url} />}
        context={<span className="inline-flex items-center gap-2"><Clock3 className="size-4" aria-hidden="true" />{deadlineStatus(isClosed, daysRemaining)}</span>}
        actions={(
          <>
            {isClosed ? (
              <Button asChild className={detailPrimaryActionClass}><Link to="/bolsas">Ver bolsas abertas</Link></Button>
            ) : scholarship.apply_url ? (
              <Button asChild className={detailPrimaryActionClass}>
                <a href={scholarship.apply_url} target="_blank" rel="noopener noreferrer">
                  {scholarship.external_url_label ?? 'Iniciar candidatura'}
                  <ExternalLink aria-hidden="true" /><span className="sr-only"> (abre noutro separador)</span>
                </a>
              </Button>
            ) : null}
            <DetailBookmark bookmarked={bookmarked} label="Guardar bolsa" onToggle={toggleBookmark} />
          </>
        )}
        summary={scholarship.description}
        summaryTitle="Sobre a bolsa"
        overview={(
          <OpportunitySummaryCard title="Resumo da bolsa" facts={facts} location={location} deadline={deadlineLabel}>
            <ReportInformationDialog entityName={scholarship.title} entityType="esta bolsa" reportEntity={{ type: 'opportunity', id: scholarship.id }} />
          </OpportunitySummaryCard>
        )}
      >
        {scholarship.coverage.length > 0 && (
          <DetailSection title="O que a bolsa inclui">
            <ul className="space-y-3">
              {scholarship.coverage.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <CheckCircle2 className="mt-1 size-4 shrink-0 text-brand" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </DetailSection>
        )}
        {scholarship.requirements && scholarship.requirements !== scholarship.eligibility && (
          <DetailSection title="Requisitos"><DetailBulletList value={scholarship.requirements} /></DetailSection>
        )}
        {scholarship.eligibility && (
          <DetailSection title="Quem pode candidatar-se"><DetailBulletList value={scholarship.eligibility} /></DetailSection>
        )}
        {scholarship.application_process && (
          <DetailSection title="Como candidatar-se"><DetailSteps value={scholarship.application_process} /></DetailSection>
        )}
        <ApplicationSafetyNotice message="Confirma a entidade e o endereço da candidatura antes de partilhares documentos pessoais." />
      </OpportunityDetailLayout>
      {related.length > 0 && (
        <RelatedCatalogue title="Bolsas semelhantes" allLink={<Link to="/bolsas">Ver todas as bolsas</Link>}>
          {related.map((item) => <ScholarshipCard key={item.id} scholarship={item} />)}
        </RelatedCatalogue>
      )}
      <SiteFooter />
    </>
  )
}

function formatAmountRange(min: string | undefined, max: string | undefined, currency: string) {
  const format = (value: string) => Number.isFinite(Number(value)) ? Number(value).toLocaleString('pt-MZ') : value
  if (min && max) return `${currency} ${format(min)} – ${format(max)}`
  if (max) return `Até ${currency} ${format(max)}`
  if (min) return `A partir de ${currency} ${format(min)}`
  return 'Valor por confirmar'
}
