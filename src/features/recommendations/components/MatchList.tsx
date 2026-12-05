import { useEffect, useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { RefreshCw, Sparkles } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { useJobSearch, useMatches, useUpdateMatchStatus, type MatchFilter } from '@/features/recommendations/api'
import { MatchCard } from '@/features/recommendations/components/MatchCard'
import { ApiError } from '@/lib/api-client'
import { cn } from '@/lib/utils'

const FILTERS: { value: MatchFilter; label: string }[] = [
  { value: 'active', label: 'Novas' },
  { value: 'dismissed', label: 'Dispensadas' },
]

const nextSearchFormat = new Intl.DateTimeFormat('pt-PT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

function refreshMessage(error: unknown) {
  if (error instanceof ApiError && error.code === 'SEARCH_TOO_SOON') {
    const next = typeof error.details?.next_allowed_at === 'string' ? new Date(error.details.next_allowed_at) : null
    return next && !Number.isNaN(next.getTime())
      ? `Já fizeste uma pesquisa recentemente. Podes pesquisar de novo a partir de ${nextSearchFormat.format(next)}, ou antes se actualizares o perfil.`
      : error.message
  }
  if (error instanceof ApiError) return error.message
  return 'Não foi possível concluir a pesquisa. Tenta novamente.'
}

interface MatchListProps {
  // True on the first visit and after a profile change: the search starts on its own.
  autoSearch: boolean
}

export function MatchList({ autoSearch }: MatchListProps) {
  const [filter, setFilter] = useState<MatchFilter>('active')
  const [page, setPage] = useState(1)
  const matches = useMatches(filter, page, true)
  const update = useUpdateMatchStatus()
  const markSeen = useUpdateMatchStatus().mutate
  const search = useJobSearch(autoSearch)
  const markedSeen = useRef(new Set<string>())

  // Matches shown in the list count as seen; each is sent once per page view.
  useEffect(() => {
    for (const match of matches.data?.data ?? []) {
      if (match.status === 'new' && !markedSeen.current.has(match.id)) {
        markedSeen.current.add(match.id)
        markSeen({ id: match.id, status: 'seen' })
      }
    }
  }, [matches.data, markSeen])

  const items = matches.data?.data ?? []
  const meta = matches.data?.meta

  return (
    <div className="max-w-3xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Filtrar recomendações" className="flex gap-2">
          {FILTERS.map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={filter === option.value}
              onClick={() => { setFilter(option.value); setPage(1) }}
              className={cn(
                'min-h-11 rounded-lg px-4 text-sm font-semibold transition-colors duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand',
                filter === option.value ? 'bg-brand text-white' : 'bg-[#f3f5f7] text-navy hover:bg-[#e8ecf1]',
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
        <Button type="button" variant="outline" disabled={search.isRunning} onClick={search.run}>
          <RefreshCw className="size-4" aria-hidden="true" />
          {search.isRunning ? 'A procurar…' : 'Procurar vagas para mim'}
        </Button>
      </div>
      {search.isRunning ? <p role="status" className="mt-3 text-sm text-[#525252]">A procurar vagas para ti. Pode demorar até um minuto.</p> : null}
      {search.status === 'error' ? <p role="alert" className="mt-3 text-sm text-danger">{refreshMessage(search.error)}</p> : null}
      {search.status === 'done' && search.result ? <p role="status" className="mt-3 text-sm text-[#176b3a]">{search.result.ranked > 0 ? 'Pesquisa concluída.' : 'Pesquisa concluída. Não há vagas novas desde a última pesquisa.'}</p> : null}

      <div className="mt-6">
        {matches.isLoading ? (
          <p role="status" className="text-sm text-[#525252]">A carregar…</p>
        ) : matches.isError ? (
          <div role="alert" className="rounded-xl border border-[#e6c2c2] bg-[#fff7f7] p-5">
            <p className="font-bold text-navy">Não foi possível carregar as recomendações</p>
            <Button type="button" variant="outline" className="mt-4" onClick={() => void matches.refetch()}>Tentar novamente</Button>
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-xl border border-[var(--surface-border)] bg-[#f7f9fc] p-7 text-center">
            <Sparkles className="mx-auto size-8 text-brand" aria-hidden="true" />
            <h2 className="mt-4 text-xl font-bold text-navy">{filter === 'dismissed' ? 'Não dispensaste nenhuma vaga' : search.isRunning ? 'Estamos a procurar vagas para ti' : 'Ainda não há vagas para o teu perfil'}</h2>
            {filter === 'active' && !search.isRunning ? (
              <Button asChild variant="outline" className="mt-5"><Link to="/perfil">Completar o perfil</Link></Button>
            ) : null}
          </div>
        ) : (
          <ul className="space-y-3">
            {items.map((match) => (
              <li key={match.id}>
                <MatchCard
                  match={match}
                  pending={update.isPending}
                  onDismiss={() => update.mutate({ id: match.id, status: 'dismissed' })}
                  onRestore={() => update.mutate({ id: match.id, status: 'seen' })}
                />
              </li>
            ))}
          </ul>
        )}
        {update.isError ? <p role="alert" className="mt-3 text-sm text-danger">Não foi possível actualizar. Tenta novamente.</p> : null}
      </div>

      {meta && meta.total_pages > 1 ? (
        <nav aria-label="Páginas" className="mt-6 flex items-center justify-between gap-3">
          <Button type="button" variant="outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Anterior</Button>
          <span className="text-sm text-[#525252]">Página {meta.page} de {meta.total_pages}</span>
          <Button type="button" variant="outline" disabled={page >= meta.total_pages} onClick={() => setPage((p) => p + 1)}>Seguinte</Button>
        </nav>
      ) : null}
    </div>
  )
}
