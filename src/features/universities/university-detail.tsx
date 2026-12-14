import { Link, useLoaderData } from '@tanstack/react-router'
import { ArrowUpRight, Building2, FileText, Mail, MapPin, Phone } from 'lucide-react'
import { useRef, useState, type KeyboardEvent } from 'react'

import SiteFooter from '@/components/SiteFooter'
import { OpportunityDetailLayout } from '@/components/layout/OpportunityDetailLayout'
import { DetailSection } from '@/components/ui/detail-content'
import { CompanyLogo } from '@/features/public/opportunities/components/CompanyLogo'
import { CatalogueCard } from '@/features/public/shared/CatalogueCard'
import { OpportunitySummaryCard } from '@/features/public/shared/OpportunityDetailContent'
import { Button } from '@/components/ui/button'
import { CampusCover } from '@/features/universities/components/CampusCover'
import type { UniversityDetail } from '@/features/universities/api'
import { UniversityCampusDirectory, UniversityFacultyDirectory, UniversityResources, UniversitySchedule } from '@/features/universities/components/UniversityProfileSections'
import { UniversityCourseList } from '@/features/universities/components/UniversityCourseList'
import { ReportInformationDialog } from '@/features/public/shared/ReportInformationDialog'
import { parseDate } from '@/lib/utils'

const TABS = [
  { id: 'overview', label: 'Visão geral' },
  { id: 'faculties', label: 'Faculdades' },
  { id: 'academics', label: 'Cursos' },
  { id: 'schedule', label: 'Horários' },
  { id: 'tuition', label: 'Propinas' },
] as const
type TabId = (typeof TABS)[number]['id']

export function UniversityDetailPage() {
  const university = useLoaderData({ from: '/universities/$slug' })
  const { profile } = university
  const tabs = TABS.filter((tab) => {
    if (tab.id === 'faculties') return Boolean(profile?.faculties?.groups.length)
    if (tab.id === 'schedule') return Boolean(profile?.study || profile?.serviceHours?.length)
    return true
  })
  const [selectedTab, setActiveTab] = useState<TabId>('overview')
  const activeTab = tabs.some((tab) => tab.id === selectedTab) ? selectedTab : 'overview'
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])

  function selectTab(index: number) {
    const tab = tabs[index]
    if (!tab) return
    setActiveTab(tab.id)
    tabRefs.current[index]?.focus()
  }

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const destinations: Record<string, number> = {
      ArrowRight: (index + 1) % tabs.length,
      ArrowLeft: (index - 1 + tabs.length) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }
    const destination = destinations[event.key]
    if (destination === undefined) return
    event.preventDefault()
    selectTab(destination)
  }

  const address = university.address || [university.city, university.country].filter(Boolean).join(', ')
  const mapsUrl = university.map_url || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`
  const website = university.website || university.more_info_url
  const deadline = university.admissions_deadline && parseDate(university.admissions_deadline).toLocaleDateString('pt-MZ', { day: 'numeric', month: 'long', year: 'numeric' })

  return (
    <>
      <OpportunityDetailLayout
        backLink={<Link to="/universidades">Voltar às universidades</Link>}
        title={university.name}
        organisationLogo={<CompanyLogo name={university.name} src={university.logo_url} />}
        cover={university.campus_image_url && <CampusCover {...university} />}
        actions={(
          <>
            {website && <Button asChild className="focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"><a href={website} target="_blank" rel="noreferrer">Site da universidade <ArrowUpRight aria-hidden="true" /><span className="sr-only"> (abre noutro separador)</span></a></Button>}
            {university.admissions_url && <Button asChild variant="outline" className="text-brand-blue focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"><a href={university.admissions_url} target="_blank" rel="noreferrer">Consultar admissões <ArrowUpRight aria-hidden="true" /><span className="sr-only"> (abre noutro separador)</span></a></Button>}
          </>
        )}
        summary={university.description || 'Informação institucional em actualização.'}
        summaryTitle="Sobre a instituição"
        campusLayout
        overview={(
          <OpportunitySummaryCard title="Resumo da universidade" facts={[{ icon: <Building2 />, label: 'Tipo de instituição', value: university.type }]} location={address} deadline={deadline || undefined}>
            <div className="flex flex-wrap items-center gap-x-5">
              {address && <a href={mapsUrl} target="_blank" rel="noreferrer" className="flex min-h-11 items-center gap-2 text-sm font-medium text-brand-blue hover:underline"><MapPin className="size-4 shrink-0" aria-hidden="true" />Ver no mapa<span className="sr-only"> (abre noutro separador)</span></a>}
              {university.email && <a href={`mailto:${university.email}`} className="flex min-h-11 items-center gap-2 text-sm text-brand-blue hover:underline"><Mail className="size-4 shrink-0" aria-hidden="true" /><span className="wrap-anywhere">{university.email}</span></a>}
              {university.phone && <a href={`tel:${university.phone.replace(/\s/g, '')}`} className="flex min-h-11 items-center gap-2 text-sm text-brand-blue hover:underline"><Phone className="size-4 shrink-0" aria-hidden="true" />{university.phone}</a>}
              {university.academic_calendar && (/^https?:\/\//.test(university.academic_calendar) ? (
                <a href={university.academic_calendar} target="_blank" rel="noreferrer" className="flex min-h-11 items-center gap-2 text-sm text-brand-blue hover:underline"><FileText className="size-4 shrink-0" aria-hidden="true" />Calendário académico</a>
              ) : <p className="py-2 text-sm">Calendário académico · {university.academic_calendar}</p>)}
              <ReportInformationDialog entityName={university.name} entityType="esta instituição" reportEntity={{ type: 'university', id: university.id }} />
            </div>
          </OpportunitySummaryCard>
        )}
      >
        <div role="tablist" aria-label="Secções da universidade" className="flex flex-wrap gap-x-4 border-b border-[var(--surface-border)]">
          {tabs.map((tab, index) => (
            <button key={tab.id} ref={(node) => { tabRefs.current[index] = node }} id={`tab-${tab.id}`} type="button" role="tab" aria-selected={activeTab === tab.id} aria-controls={`panel-${tab.id}`} tabIndex={activeTab === tab.id ? 0 : -1} onClick={() => setActiveTab(tab.id)} onKeyDown={(event) => handleTabKeyDown(event, index)} className={`min-h-11 border-b-2 px-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue ${activeTab === tab.id ? 'border-brand-blue text-brand-blue' : 'border-transparent text-navy hover:text-brand-blue'}`}>
              {tab.label}
            </button>
          ))}
        </div>
        {tabs.map((tab) => (
          <div key={tab.id} id={`panel-${tab.id}`} role="tabpanel" aria-labelledby={`tab-${tab.id}`} tabIndex={0} hidden={activeTab !== tab.id} className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-blue [&>section:first-child]:border-t-0 [&>section:first-child]:pt-0 [&>div>section:first-child]:border-t-0 [&>div>section:first-child]:pt-0">
            {activeTab === tab.id && (
              <UniversityTabContent id={tab.id} university={university} />
            )}
          </div>
        ))}
      </OpportunityDetailLayout>
      <SiteFooter />
    </>
  )
}

function UniversityTabContent({ id, university }: { id: TabId; university: UniversityDetail }) {
  const { profile } = university
  switch (id) {
    case 'faculties':
      return profile?.faculties ? <UniversityFacultyDirectory faculties={profile.faculties} /> : null
    case 'schedule':
      return <UniversitySchedule study={profile?.study} serviceHours={profile?.serviceHours} />
    case 'academics':
      return <AcademicsContent university={university} />
    case 'tuition':
      return <CostsContent university={university} />
    case 'overview':
      return <OverviewContent university={university} />
  }
}

function OverviewContent({ university }: { university: UniversityDetail }) {
  const courses = university.courses ?? []
  const { campuses, resources } = university.profile ?? {}
  return (
    <div className="space-y-8">
      <DetailSection title="Áreas de ensino">
        {university.fields?.length ? <BulletList items={university.fields} empty="Áreas por confirmar." /> : <p>Áreas por confirmar.</p>}
      </DetailSection>
      {campuses && campuses.places.length > 0 && <UniversityCampusDirectory campuses={campuses} />}
      {resources && resources.length > 0 && <UniversityResources resources={resources} />}
      <DetailSection title="Cursos e programas"><UniversityCourseList courses={courses} universityName={university.name} logo={university.logo_url} /></DetailSection>
      <DetailSection title="Propinas e taxas"><FeesList fees={university.fees ?? []} /></DetailSection>
      {university.overview_admission ? <DetailSection title={university.overview_admission.title}><BulletList items={university.overview_admission.items} empty="Requisitos por confirmar." /></DetailSection> : null}
      <DetailSection title="Bolsas disponíveis"><ScholarshipList scholarships={university.scholarships ?? []} /></DetailSection>
    </div>
  )
}

function AcademicsContent({ university }: { university: UniversityDetail }) {
  return <div className="space-y-8"><DetailSection title="Cursos e programas"><UniversityCourseList courses={university.courses ?? []} universityName={university.name} logo={university.logo_url} /></DetailSection></div>
}

function CostsContent({ university }: { university: UniversityDetail }) {
  return <div className="space-y-8"><DetailSection title="Propinas e taxas"><FeesList fees={university.fees ?? []} /></DetailSection><DetailSection title="Bolsas disponíveis"><ScholarshipList scholarships={university.scholarships ?? []} /></DetailSection></div>
}

function FeesList({ fees }: { fees: Array<{ label: string; value: string }> }) {
  if (!fees.length) return <p className="text-sm text-[#525252]">Propinas e taxas por confirmar.</p>
  return <dl className="divide-y divide-[#e5e5e5]">{fees.map((fee) => <div key={fee.label} className="flex min-h-14 items-center justify-between gap-4 py-3 text-sm"><dt className="text-[#525252]">{fee.label}</dt><dd className="text-right font-semibold">{fee.value}</dd></div>)}</dl>
}

function ScholarshipList({ scholarships }: { scholarships: NonNullable<UniversityDetail['scholarships']> }) {
  if (!scholarships.length) return <p className="text-sm text-[#525252]">Bolsas por confirmar.</p>
  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {scholarships.map((item) => (
        <li key={item.id ?? item.name}>
          <CatalogueCard title={item.name} provider={item.provider || item.provider_name} deadline={item.deadline} footerNote={item.amount} />
        </li>
      ))}
    </ul>
  )
}

function BulletList({ items, empty }: { items: string[]; empty: string }) {
  if (!items.length) return <p className="text-sm text-[#525252]">{empty}</p>
  return <ul className="list-disc space-y-2 pl-5 text-sm leading-6 text-[#404040]">{items.map((item) => <li key={item}>{item}</li>)}</ul>
}
