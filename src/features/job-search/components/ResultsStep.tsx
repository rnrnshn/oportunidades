import { useEffect, useRef, useState } from 'react'
import { PenLine, RefreshCw, Sparkles } from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  useJobSearch,
  useMatches,
  useUpdateCompanyStatus,
  useUpdateMatchStatus,
  type MatchFilter,
  type Profile,
} from '@/features/job-search/api'
import { CompanyCard, VacancyCard } from '@/features/job-search/components/ResultCards'
import { ApiError } from '@/lib/api-client'

const dayFormat = new Intl.DateTimeFormat('pt-PT', { weekday: 'long', hour: '2-digit', minute: '2-digit' })

function plural(n: number, one: string, many: string) {
  return `${n} ${n === 1 ? one : many}`
}

function searchError(error: unknown) {
  if (error instanceof ApiError && error.code === 'SEARCH_LIMIT') return 'Já usaste as 3 pesquisas de hoje. Podes procurar de novo amanhã.'
  if (error instanceof ApiError && error.code === 'PROFILE_INCOMPLETE') return 'Falta completar o teu perfil antes de procurar.'
  if (error instanceof ApiError) return error.message
  return 'Não foi possível concluir a pesquisa. Tenta novamente.'
}

interface ResultsStepProps {
  profile: Profile
  firstName: string
  onEditProfile: () => void
}

// Step 4: what matched, with the reason for each. Fit, never a promise: counts are what matched, empty is said plainly.
export function ResultsStep({ profile, firstName, onEditProfile }: ResultsStepProps) {
  const [filter, setFilter] = useState<MatchFilter>('active')
  const firstSearch = !profile.last_matched_at && profile.searches_left > 0
  const search = useJobSearch(firstSearch)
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
  }, [vacancies, companies, closeVacancies, closeCompanies, markMatchSeen, markCompanySeen])

  const left = profile.searches_left
  const nextSearch = profile.next_search_at ? new Date(profile.next_search_at) : null
  const total = vacancies.length + companies.length
  const closeTotal = closeVacancies.length + closeCompanies.length
  const pending = updateMatch.isPending || updateCompany.isPending

  const heading = search.isRunning
    ? 'A procurar vagas para ti…'
    : filter === 'dismissed'
      ? 'Vagas e empresas que dispensaste'
      : total > 0
        ? `${firstName ? `${firstName}, encontrámos` : 'Encontrámos'} ${[vacancies.length > 0 && plural(vacancies.length, 'vaga', 'vagas'), companies.length > 0 && plural(companies.length, 'empresa', 'empresas')].filter(Boolean).join(' e ')} que ${total === 1 ? 'combina' : 'combinam'} com o teu perfil`
        : closeTotal > 0
          ? 'Ainda não encontrámos vagas que combinem bem com o teu perfil'
          : 'Ainda não encontrámos vagas para o teu perfil'

  return (
    <section aria-labelledby="results-step-title" className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <h2 id="results-step-title" tabIndex={-1} className="outline-none text-xl font-bold leading-snug text-navy sm:text-2xl">{heading}</h2>
        <div className="flex shrink-0 flex-col items-stretch gap-1 sm:items-end">
          <Button type="button" variant="outline" disabled={search.isRunning || left === 0} onClick={search.run} className="min-h-11">
            <RefreshCw className="size-4" aria-hidden="true" />
            {search.isRunning ? 'A procurar…' : 'Procurar de novo'}
          </Button>
          <p className="text-xs text-[#525252] sm:text-right">
            {left > 0 ? `${plural(left, 'pesquisa', 'pesquisas')} hoje` : nextSearch ? `Nova pesquisa ${dayFormat.format(nextSearch)}` : 'Podes procurar de novo amanhã'}
          </p>
        </div>
      </div>

      {search.isRunning ? <p role="status" className="rounded-xl bg-[#e6f0ff] p-4 text-sm text-navy">A comparar o teu perfil com as vagas publicadas. Pode demorar até um minuto.</p> : null}
      {search.status === 'error' ? <p role="alert" className="rounded-xl bg-[#fff7f7] p-4 text-sm text-danger">{searchError(search.error)}</p> : null}
      {profile.match_pending && !search.isRunning && profile.last_matched_at ? (
        <div className="flex flex-col gap-3 rounded-xl bg-[#fff8e6] p-4 text-sm text-[#5c4300] sm:flex-row sm:items-center sm:justify-between">
          <p>O teu perfil mudou. Procura de novo para actualizar as vagas.</p>
          <Button type="button" variant="outline" disabled={left === 0} onClick={search.run}>Procurar de novo</Button>
        </div>
      ) : null}

      {matches.isLoading ? (
        <p role="status" className="text-sm text-[#525252]">A carregar…</p>
      ) : matches.isError ? (
        <div role="alert" className="rounded-xl border border-[#e6c2c2] bg-[#fff7f7] p-5">
          <p className="font-bold text-navy">Não foi possível carregar as vagas</p>
          <Button type="button" variant="outline" className="mt-4" onClick={() => void matches.refetch()}>Tentar novamente</Button>
        </div>
      ) : total === 0 && closeTotal === 0 && !search.isRunning ? (
        <EmptyState filter={filter} searchesLeft={left} onShowActive={() => setFilter('active')} />
      ) : (
        <div className="space-y-8">
          {vacancies.length > 0 ? (
            <div>
              <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-[#525252]">Vagas</h3>
              <ul className="space-y-3">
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
          {total === 0 && closeTotal > 0 ? (
            <p className="rounded-xl bg-[#f7f9fc] p-4 text-sm leading-6 text-[#363636]">O teu perfil está completo, mas nenhuma vaga aberta combina bem com ele neste momento. Estas combinam em parte.</p>
          ) : null}
          {companies.length > 0 ? (
            <div>
              <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-[#525252]">Empresas na tua área</h3>
              <ul className="space-y-3">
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
              <h3 className="text-sm font-semibold uppercase tracking-wide text-[#525252]">Também podem interessar-te</h3>
              <p className="mt-1 mb-3 text-sm text-[#525252]">Encaixe parcial: algumas coisas combinam com o teu perfil, outras não. O motivo de cada uma diz o quê.</p>
              <ul className="space-y-3">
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

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--surface-border)] pt-5">
        <button type="button" onClick={onEditProfile} className="inline-flex min-h-11 items-center gap-2 rounded-lg text-sm font-semibold text-brand hover:underline">
          <PenLine className="size-4" aria-hidden="true" />
          Editar perfil
        </button>
        <button
          type="button"
          aria-pressed={filter === 'dismissed'}
          onClick={() => setFilter((value) => (value === 'active' ? 'dismissed' : 'active'))}
          className="inline-flex min-h-11 items-center rounded-lg text-sm font-semibold text-[#525252] hover:underline"
        >
          {filter === 'active' ? 'Ver dispensadas' : 'Voltar às vagas'}
        </button>
      </div>
    </section>
  )
}

// The profile is complete at this step, so an empty result is about the vacancies, not the student.
function EmptyState({ filter, searchesLeft, onShowActive }: { filter: MatchFilter; searchesLeft: number; onShowActive: () => void }) {
  if (filter === 'dismissed') {
    return (
      <div className="rounded-xl border border-[var(--surface-border)] bg-[#f7f9fc] p-7 text-center">
        <p className="font-semibold text-navy">Não dispensaste nenhuma vaga nem empresa.</p>
        <Button type="button" variant="outline" className="mt-4" onClick={onShowActive}>Voltar às vagas</Button>
      </div>
    )
  }
  return (
    <div className="rounded-xl border border-[var(--surface-border)] bg-[#f7f9fc] p-7 text-center">
      <Sparkles className="mx-auto size-8 text-brand" aria-hidden="true" />
      <p className="mt-4 font-semibold text-navy">O teu perfil está completo.</p>
      <p className="mt-2 text-sm leading-6 text-[#363636]">
        Neste momento não há vagas abertas que combinem bem com ele. Entram vagas novas todos os dias, por isso vale a pena voltar a procurar{searchesLeft === 0 ? ' amanhã' : ' mais tarde'}.
      </p>
    </div>
  )
}
