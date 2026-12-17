import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useSearch } from '@tanstack/react-router'
import { ArrowRight, CalendarDays, Users } from 'lucide-react'
import { useRef, useState, type KeyboardEvent } from 'react'

import { listingSurfaceClass } from '@/components/ui/card'
import SiteFooter from '@/components/SiteFooter'
import { Button } from '@/components/ui/button'
import { ListingError } from '@/components/ui/listing-state'
import { mentorsListOptions } from '@/features/public/mentorship/api'
import { matchesMentorArea, MentorAreaFilters, type MentorArea } from '@/features/public/mentorship/components/MentorAreaFilters'
import { MentorsList } from '@/features/public/mentorship/components/MentorsList'
import { MentorshipIntakeDialog, type MentorshipIntake } from '@/features/public/mentorship/components/MentorshipIntakeDialog'
import { formatGroupSchedule, groupSessionsOptions, isGroupRegistrationOpen } from '@/features/public/mentorship/group-sessions'

const MENTORSHIP_TABS = [
  { value: 'mentors', label: 'Mentores' },
  { value: 'groups', label: 'Sessões em grupo' },
] as const

type MentorshipTab = (typeof MENTORSHIP_TABS)[number]['value']

export function MentorsPage() {
  const { data: mentors = [], isLoading, isError, refetch } = useQuery(mentorsListOptions)
  const { seccao } = useSearch({ from: '/mentoria/' })
  const navigate = useNavigate({ from: '/mentoria/' })
  const activeTab: MentorshipTab = seccao === 'grupos' ? 'groups' : 'mentors'
  const queryClient = useQueryClient()
  const groups = useQuery({ ...groupSessionsOptions, enabled: activeTab === 'groups' })
  const [intake, setIntake] = useState<MentorshipIntake>()
  const [interest, setInterest] = useState<MentorArea>('')
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])
  const filteredMentors = interest ? mentors.filter((mentor) => matchesMentorArea(mentor.expertise, interest)) : mentors

  function selectTab(tab: MentorshipTab) {
    if (tab === activeTab) return
    void navigate({ search: tab === 'groups' ? { seccao: 'grupos' } : {}, resetScroll: false })
  }

  function handleTabKeys(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
    event.preventDefault()
    const nextIndex = event.key === 'Home' ? 0 : event.key === 'End' ? 1 : index === 0 ? 1 : 0
    tabRefs.current[nextIndex]?.focus()
    selectTab(MENTORSHIP_TABS[nextIndex].value)
  }

  return (
    <main className="bg-[var(--search-canvas)] text-navy">
      <div className="mx-auto max-w-6xl px-5 py-8 sm:px-6 md:py-12">
        <header className="flex flex-col gap-6 pb-2 md:flex-row md:items-end md:justify-between">
          <div><h1 className="text-3xl font-bold tracking-tight md:text-4xl">Mentoria</h1><p className="mt-3 max-w-2xl text-[#525252]">Conversa com um mentor sobre estudos ou trabalho.</p></div>
          <Button type="button" aria-haspopup="dialog" variant="outline" onClick={(event) => {
            event.currentTarget.focus()
            setIntake({ kind: 'mentor' })
          }} className="self-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue md:self-auto">
            Quero ser mentor
          </Button>
        </header>

        <div role="tablist" aria-label="Conteúdo de mentoria" className="mt-6 inline-flex max-w-full gap-1 rounded-xl bg-white p-1">
          {MENTORSHIP_TABS.map(({ value, label }, index) => (
            <button
              key={value}
              ref={(node) => { tabRefs.current[index] = node }}
              type="button"
              role="tab"
              aria-selected={activeTab === value}
              aria-controls={`${value}-panel`}
              id={`${value}-tab`}
              tabIndex={activeTab === value ? 0 : -1}
              onClick={() => selectTab(value)}
              onKeyDown={(event) => handleTabKeys(event, index)}
              className="min-h-11 rounded-lg px-4 text-sm font-semibold text-navy hover:bg-[var(--bg-info)] aria-selected:bg-brand-blue aria-selected:text-white aria-selected:hover:bg-brand-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
            >
              {label}
            </button>
          ))}
        </div>

        <section role="tabpanel" id="mentors-panel" aria-labelledby="mentors-tab" hidden={activeTab !== 'mentors'} className="pt-4">
          {activeTab === 'mentors' && (
            <>
              <MentorAreaFilters value={interest} onChange={setInterest} />
              <div className="mt-8">
                <h2 className="mb-4 text-2xl font-bold">Explorar mentores</h2>
                {isLoading ? (
                  <p role="status" className="text-sm text-[#525252]">A carregar mentores…</p>
                ) : isError ? (
                  <ListingError onRetry={() => void refetch()} />
                ) : (
                  <>
                    <p role="status" className="sr-only">{filteredMentors.length} {filteredMentors.length === 1 ? 'mentor encontrado' : 'mentores encontrados'}</p>
                    <MentorsList
                      mentors={filteredMentors}
                      emptyDescription={interest ? 'Escolhe outra área ou vê todos os mentores.' : undefined}
                    />
                  </>
                )}
              </div>
            </>
          )}
        </section>

        <section role="tabpanel" id="groups-panel" aria-labelledby="groups-tab" hidden={activeTab !== 'groups'} className="pt-8">
          <h2 className="text-2xl font-bold">Sessões em grupo</h2>
          {activeTab === 'groups' && (
            <div className="mt-6">
              {groups.isLoading ? <p role="status" className="text-sm text-muted">A carregar sessões em grupo…</p>
                : groups.isError ? <ListingError onRetry={() => void groups.refetch()} />
                : !groups.data?.length ? <p className="text-muted">De momento não há sessões em grupo agendadas.</p>
                : <div className="grid gap-5 md:grid-cols-3">
                  {groups.data.map((session) => (
                    <article key={session.id} className={`${listingSurfaceClass} flex h-full flex-col p-5`}>
                      <p className="text-sm font-semibold text-brand">{session.topic}</p>
                      <h3 className="mt-2 text-lg font-bold">{session.title}</h3>
                      <dl className="mt-5 grid gap-3 text-sm text-[#525252]">
                        <div className="flex items-center gap-2">
                          <CalendarDays className="size-4 shrink-0 text-brand" aria-hidden="true" />
                          <div><dt className="sr-only">Horário</dt><dd><time dateTime={session.starts_at}>{formatGroupSchedule(session)}</time></dd></div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Users className="size-4 shrink-0 text-brand" aria-hidden="true" />
                          <div><dt className="sr-only">Nível e vagas</dt><dd>{session.level}{session.available_places > 0 ? ` · ${session.available_places} ${session.available_places === 1 ? 'lugar' : 'lugares'}` : ''}</dd></div>
                        </div>
                      </dl>
                      {isGroupRegistrationOpen(session) ? <button
                        type="button"
                        aria-haspopup="dialog"
                        aria-label={`Pedir inscrição em ${session.title}`}
                        onClick={(event) => {
                          event.currentTarget.focus()
                          setIntake({ kind: 'group', session })
                        }}
                        className="mt-6 inline-flex min-h-11 items-center gap-2 self-start rounded font-semibold text-brand hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
                      >
                        Pedir inscrição <ArrowRight className="size-4" aria-hidden="true" />
                      </button> : <p className="mt-6 flex min-h-11 items-center text-sm text-muted">{session.registration_open ? 'Sem lugares disponíveis' : 'Inscrições encerradas'}</p>}
                    </article>
                  ))}
                </div>}
            </div>
          )}
        </section>
      </div>
      {intake && <MentorshipIntakeDialog intake={intake} onClose={() => {
        if (intake.kind === 'group') void queryClient.invalidateQueries({ queryKey: groupSessionsOptions.queryKey })
        setIntake(undefined)
      }} />}
      <SiteFooter />
    </main>
  )
}
