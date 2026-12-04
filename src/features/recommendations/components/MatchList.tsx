import { useEffect, useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { RefreshCw, Sparkles } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { useMatches, useRefreshMatches, useUpdateMatchStatus, type MatchFilter } from '@/features/recommendations/api'
import { MatchCard } from '@/features/recommendations/components/MatchCard'
import { ApiError } from '@/lib/api-client'
import { cn } from '@/lib/utils'

const FILTERS: { value: MatchFilter; label: string }[] = [
  { value: 'active', label: 'Novas' },
  { value: 'dismissed', label: 'Dispensadas' },
]

function refreshMessage(error: unknown) {
  if (error instanceof ApiError && error.code === 'RATE_LIMITED') return 'Já pediste uma actualização há pouco. Tenta novamente mais tarde.'
  if (error instanceof ApiError) return error.message
  return 'Não foi possível pedir novas recomendações.'
}

export function MatchList({ matchPending }: { matchPending: boolean }) {
  const [filter, setFilter] = useState<MatchFilter>('active')
  const [page, setPage] = useState(1)
  const matches = useMatches(filter, page, true)
  const update = useUpdateMatchStatus()
  const markSeen = useUpdateMatchStatus().mutate
  const refresh = useRefreshMatches()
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
        <Button type="button" variant="outline" disabled={refresh.isPending || matchPending} onClick={() => refresh.mutate()}>
          <RefreshCw className="size-4" aria-hidden="true" />
          {matchPending ? 'A procurar…' : 'Procurar agora'}
        </Button>
      </div>
      {refresh.isError ? <p role="alert" className="mt-3 text-sm text-danger">{refreshMessage(refresh.error)}</p> : null}
      {refresh.isSuccess ? <p role="status" className="mt-3 text-sm text-[#176b3a]">Pedido registado. As novas vagas aparecem aqui em breve.</p> : null}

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
            <h2 className="mt-4 text-xl font-bold text-navy">{filter === 'dismissed' ? 'Não dispensaste nenhuma vaga' : matchPending ? 'Estamos a procurar vagas para ti' : 'Ainda não há vagas para o teu perfil'}</h2>
            {filter === 'active' && !matchPending ? (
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
