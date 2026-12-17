import { useEffect, useRef, useState } from 'react'
import { PenLine, RefreshCw, Sparkles } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { listingSurfaceClass } from '@/components/ui/card'
import { ListingLoading } from '@/components/ui/listing-state'
import {
  useJobSearch,
  useMatches,
  useUpdateCompanyStatus,
  useUpdateMatchStatus,
  type MatchFilter,
  type Profile,
} from '@/features/job-search/api'
import { SearchProgress } from '@/features/job-search/components/SearchProgress'
import { CompanyCard, VacancyCard } from '@/features/job-search/components/ResultCards'
import { ApiError } from '@/lib/api-client'

const dayFormat = new Intl.DateTimeFormat('pt-MZ', { weekday: 'long', hour: '2-digit', minute: '2-digit' })

function plural(n: number, one: string, many: string) {
  return `${n} ${n === 1 ? one : many}`
}

function searchError(error: unknown) {
  if (error instanceof ApiError && error.code === 'SEARCH_LIMIT') return 'Atingiste o limite de pesquisas de hoje. Podes voltar a pesquisar amanhã.'
  if (error instanceof ApiError && error.code === 'PROFILE_INCOMPLETE') return 'Falta completar o teu perfil antes de procurar.'
  if (error instanceof ApiError) return error.message
  return 'Não foi possível concluir a pesquisa. Tenta novamente.'
}

interface ResultsStepProps {
  profile: Profile
  onEditProfile: () => void
  refreshAfterSave: boolean
}

// Step 4: what matched, with the reason for each. Fit, never a promise: counts are what matched, empty is said plainly.
export function ResultsStep({ profile, onEditProfile, refreshAfterSave }: ResultsStepProps) {
  const [filter, setFilter] = useState<MatchFilter>('active')
  const autoSearch = profile.searches_left > 0 && (refreshAfterSave || !profile.last_matched_at || profile.match_pending)
  const search = useJobSearch(autoSearch)
  const searching = search.isRunning || (autoSearch && search.status === 'idle')
  const matches = useMatches(filter, true)
  const updateMatch = useUpdateMatchStatus()
  const updateCompany = useUpdateCompanyStatus()
  const markMatchSeen = useUpdateMatchStatus().mutate
  const markCompanySeen = useUpdateCompanyStatus().mutate
  const seen = useRef(new Set<string>())

  const vacancies = matches.data?.data ?? []
  const companies = matches.data?.companies ?? []
  // Close matches only appear with the active list; dismissed ones are listed with the others.
  const closeVacancies = filter === 'active' ? (matches.data?.close.data ?? []) : []
  const closeCompanies = filter === 'active' ? (matches.data?.close.companies ?? []) : []

  // What the student has seen on this page counts as seen; each is sent once.
  useEffect(() => {
    if (searching) return
    for (const match of [...vacancies, ...closeVacancies]) {
      if (match.status === 'new' && !seen.current.has(match.id)) {
        seen.current.add(match.id)
        markMatchSeen({ id: match.id, status: 'seen' })
      }
    }
    for (const company of [...companies, ...closeCompanies]) {
      if (company.status === 'new' && !seen.current.has(company.id)) {
        seen.current.add(company.id)
        markCompanySeen({ id: company.id, status: 'seen' })
      }
    }
  }, [vacancies, companies, closeVacancies, closeCompanies, markMatchSeen, markCompanySeen, searching])

  const left = profile.searches_left
  const nextSearch = profile.next_search_at ? new Date(profile.next_search_at) : null
  const total = vacancies.length + companies.length
  const closeTotal = closeVacancies.length + closeCompanies.length
  const splitResults = vacancies.length > 0 && companies.length > 0
  const pending = updateMatch.isPending || updateCompany.isPending

  const loadingMatches = matches.isLoading
  const count = [
    vacancies.length > 0 && plural(vacancies.length, 'vaga', 'vagas'),
    companies.length > 0 && plural(companies.length, 'empresa', 'empresas'),
  ].filter(Boolean).join(' e ')

  let summary: string
  if (searching) {
    summary = 'A tua pesquisa está em curso.'
  } else if (loadingMatches) {
    summary = 'A carregar os teus resultados…'
  } else if (matches.isError) {
    summary = 'Não foi possível carregar os teus resultados.'
  } else if (filter === 'dismissed') {
    summary = 'Podes repor vagas e empresas que dispensaste.'
  } else if (total > 0) {
    summary = `Encontrámos ${count} para o teu perfil.`
  } else if (closeTotal > 0) {
    summary = 'Encontrámos algumas opções que correspondem em parte ao teu perfil.'
  } else {
    summary = 'Ainda não encontrámos vagas nem empresas para o teu perfil.'
  }

  return (
    <section aria-labelledby="results-step-title" className="space-y-6">
      <header className="grid gap-x-6 gap-y-3 md:grid-cols-[minmax(0,1fr)_auto] md:items-start">
        <div className="min-w-0">
          <h1 id="results-step-title" tabIndex={-1} className="text-2xl font-bold leading-tight tracking-tight text-navy focus:outline-none md:text-4xl">Oportunidades para ti</h1>
          <p role="status" className="mt-2 max-w-2xl text-sm leading-6 text-[#525252] sm:text-base">{summary}</p>
        </div>
        <div className="flex flex-col items-start gap-1 md:items-end">
          <Button type="button" disabled={searching || left === 0} onClick={() => { setFilter('active'); void search.run() }}>
            <RefreshCw className={`size-4 ${searching ? 'motion-safe:animate-spin' : ''}`} aria-hidden="true" />
            {searching ? 'A pesquisar…' : 'Nova pesquisa'}
          </Button>
          <p className="text-xs leading-5 text-[#525252]">
            {left > 0 ? `${plural(left, 'pesquisa disponível', 'pesquisas disponíveis')} hoje` : nextSearch ? `Disponível novamente ${dayFormat.format(nextSearch)}` : 'Podes voltar a pesquisar amanhã'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 md:col-span-2">
          <Button type="button" variant="ghost" disabled={searching} onClick={onEditProfile} className="px-0 text-brand-blue underline-offset-4 hover:bg-transparent hover:text-brand-blue hover:underline focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue [&:has(>svg)]:px-0">
            <PenLine className="size-4" aria-hidden="true" />
            Editar perfil
          </Button>
          <Button
            type="button"
            variant="ghost"
            disabled={searching}
            onClick={() => setFilter(filter === 'active' ? 'dismissed' : 'active')}
            className="px-0 text-[#525252] underline-offset-4 hover:bg-transparent hover:text-navy hover:underline focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
          >
            {filter === 'active' ? 'Ver dispensadas' : 'Voltar às recomendações'}
          </Button>
        </div>
      </header>

      {search.status === 'error' ? <p role="alert" className="rounded-xl bg-[#fff7f7] p-4 text-sm text-danger">{searchError(search.error)}</p> : null}
      {profile.match_pending && !searching && search.status !== 'done' && profile.last_matched_at ? (
        <p className="rounded-xl bg-[#fff8e6] p-4 text-sm text-[#5c4300]">O teu perfil mudou. Faz uma nova pesquisa para actualizar as recomendações.</p>
      ) : null}

      {searching ? (
        <SearchProgress receivingResults={search.status === 'loading-results'} />
      ) : loadingMatches ? (
        <ListingLoading label="resultados" />
      ) : matches.isError ? (
        <div role="alert" className="rounded-xl border border-[#e6c2c2] bg-[#fff7f7] p-5">
          <p className="font-bold text-navy">Não foi possível carregar as vagas</p>
          <Button type="button" variant="outline" className="mt-4" onClick={() => void matches.refetch()}>Tentar novamente</Button>
        </div>
      ) : total === 0 && closeTotal === 0 ? (
        <EmptyState filter={filter} searchesLeft={left} onShowActive={() => setFilter('active')} />
      ) : (
        <div className={`grid items-start gap-6 ${splitResults ? 'lg:grid-cols-[minmax(0,1fr)_minmax(0,20rem)]' : ''}`}>
          {vacancies.length > 0 ? (
            <div>
              <h2 className="mb-3 text-lg font-bold text-navy">Vagas</h2>
              <ul className="space-y-4">
                {vacancies.map((match) => (
                  <li key={match.id}>
                    <VacancyCard
                      match={match}
                      pending={pending}
                      onDismiss={() => updateMatch.mutate({ id: match.id, status: 'dismissed' })}
                      onRestore={() => updateMatch.mutate({ id: match.id, status: 'seen' })}
                    />
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {companies.length > 0 ? (
            <div>
              <h2 className="mb-3 text-lg font-bold text-navy">Empresas na tua área</h2>
              <ul className="space-y-4">
                {companies.map((company) => (
                  <li key={company.id}>
                    <CompanyCard
                      company={company}
                      pending={pending}
                      onDismiss={() => updateCompany.mutate({ id: company.id, status: 'dismissed' })}
                      onRestore={() => updateCompany.mutate({ id: company.id, status: 'seen' })}
                    />
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {closeTotal > 0 ? (
            <div>
              <h2 className="text-lg font-bold text-navy">Também podem interessar-te</h2>
              <p className="mt-1 mb-3 text-sm text-[#525252]">Vê em cada cartão o que combina com o teu perfil e o que falta confirmar.</p>
              <ul className="space-y-4">
                {closeVacancies.map((match) => (
                  <li key={match.id}>
                    <VacancyCard
                      match={match}
                      pending={pending}
                      onDismiss={() => updateMatch.mutate({ id: match.id, status: 'dismissed' })}
                      onRestore={() => updateMatch.mutate({ id: match.id, status: 'seen' })}
                    />
                  </li>
                ))}
                {closeCompanies.map((company) => (
                  <li key={company.id}>
                    <CompanyCard
                      company={company}
                      pending={pending}
                      onDismiss={() => updateCompany.mutate({ id: company.id, status: 'dismissed' })}
                      onRestore={() => updateCompany.mutate({ id: company.id, status: 'seen' })}
                    />
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      )}
      {updateMatch.isError || updateCompany.isError ? <p role="alert" className="text-sm text-danger">Não foi possível actualizar. Tenta novamente.</p> : null}
    </section>
  )
}

// The profile is complete at this step, so an empty result is about the vacancies, not the student.
function EmptyState({ filter, searchesLeft, onShowActive }: { filter: MatchFilter; searchesLeft: number; onShowActive: () => void }) {
  if (filter === 'dismissed') {
    return (
      <div className={`${listingSurfaceClass} p-7 text-center`}>
        <p className="font-semibold text-navy">Não dispensaste nenhuma vaga nem empresa.</p>
        <Button type="button" variant="outline" className="mt-4" onClick={onShowActive}>Voltar às vagas</Button>
      </div>
    )
  }
  return (
    <div className={`${listingSurfaceClass} p-7 text-center`}>
      <Sparkles className="mx-auto size-8 text-brand" aria-hidden="true" />
      <p className="mt-4 font-semibold text-navy">O teu perfil está completo.</p>
      <p className="mt-2 text-sm leading-6 text-[#363636]">
        {searchesLeft === 0 ? 'Podes voltar a pesquisar amanhã.' : 'Experimenta ajustar as preferências ou consulta todas as vagas.'}
      </p>
    </div>
  )
}
