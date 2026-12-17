import { ArrowUpRight, MapPin } from 'lucide-react'

import { DetailSection } from '@/components/ui/detail-content'
import type { UniversityProfile } from '@/features/universities/university-profile'

type Source = NonNullable<UniversityProfile['resources']>[number]

function SourceLink({ source }: { source: Source }) {
  return (
    <a href={source.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-sm text-sm font-semibold text-brand-blue hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue">
      <span className="wrap-anywhere">{source.label}</span>
      <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
      <span className="sr-only"> (abre noutro separador)</span>
    </a>
  )
}

export function UniversityFacultyDirectory({ faculties }: { faculties: NonNullable<UniversityProfile['faculties']> }) {
  return (
    <DetailSection title="Faculdades e escolas">
      {faculties.groups.map((group) => (
        <div key={group.title} className="space-y-2">
          {faculties.groups.length > 1 && <h3 className="font-semibold text-navy">{group.title}</h3>}
          <ul className="grid list-disc gap-x-8 gap-y-1 pl-5 text-sm leading-6 marker:text-brand-blue sm:grid-cols-2">
            {group.names.map((name) => <li key={name}>{name}</li>)}
          </ul>
        </div>
      ))}
      <SourceLink source={faculties.source} />
    </DetailSection>
  )
}

export function UniversityCampusDirectory({ campuses }: { campuses: NonNullable<UniversityProfile['campuses']> }) {
  return (
    <DetailSection title="Campus e localizações">
      <ul className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
        {campuses.places.map((place) => (
          <li key={place.name} className="flex items-start gap-2">
            <MapPin className="mt-1 size-4 shrink-0 text-brand-blue" aria-hidden="true" />
            <div>
              <p className="font-semibold text-navy">{place.name}</p>
              <p className="text-sm">{place.location}</p>
            </div>
          </li>
        ))}
      </ul>
      <SourceLink source={campuses.source} />
    </DetailSection>
  )
}

export function UniversitySchedule({ study, serviceHours }: Pick<UniversityProfile, 'study' | 'serviceHours'>) {
  return (
    <div className="space-y-8">
      {study && (
        <DetailSection title="Regimes e horários de aulas">
          <p>{study.regimes} O horário das aulas varia conforme o curso e a turma.</p>
          {!study.exams && <SourceLink source={study.source} />}
        </DetailSection>
      )}
      {study?.exams && (
        <DetailSection title="Exames de admissão">
          <p className="font-semibold text-navy">{study.exams.dates}</p>
          <p>{study.exams.sessions}</p>
          <SourceLink source={study.source} />
        </DetailSection>
      )}
      {serviceHours && serviceHours.length > 0 && (
        <DetailSection title="Horários de atendimento">
          <ul className="divide-y divide-[var(--surface-border)]">
            {serviceHours.map((service) => (
              <li key={service.name} className="space-y-2 py-4 first:pt-0 last:pb-0">
                <h3 className="font-semibold text-navy">{service.name}</h3>
                {service.location && <p className="text-sm">{service.location}</p>}
                <dl className="space-y-1 text-sm">
                  {service.times.map((time) => (
                    <div key={time.days} className="flex flex-wrap gap-x-2">
                      <dt>{time.days}</dt>
                      <dd className="font-semibold tabular-nums text-navy">{time.hours}</dd>
                    </div>
                  ))}
                </dl>
                <SourceLink source={service.source} />
              </li>
            ))}
          </ul>
        </DetailSection>
      )}
    </div>
  )
}

export function UniversityResources({ resources }: { resources: NonNullable<UniversityProfile['resources']> }) {
  return (
    <DetailSection title="Calendários e serviços académicos">
      <ul>
        {resources.map((source) => <li key={source.url}><SourceLink source={source} /></li>)}
      </ul>
    </DetailSection>
  )
}
