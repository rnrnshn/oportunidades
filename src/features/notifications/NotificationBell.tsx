import { Link } from '@tanstack/react-router'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Bell } from 'lucide-react'
import { useState } from 'react'
import { z } from 'zod'

import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { apiRequest, apiRequestEnvelope } from '@/lib/api-client'
import { cn } from '@/lib/utils'

// In-app notifications (/v1/account/notifications), e.g. "Novas vagas para ti" from the matching worker.

const NotificationSchema = z.object({
  id: z.string(),
  kind: z.string(),
  title: z.string(),
  body: z.string(),
  link: z.string(),
  read_at: z.string().nullable(),
  updated_at: z.string(),
})

const NotificationsResponseSchema = z.object({
  data: z.array(NotificationSchema),
  meta: z.object({ unread: z.number() }),
})

type Notification = z.infer<typeof NotificationSchema>

export const notificationsQueryKey = ['notifications'] as const

const timeFormat = new Intl.DateTimeFormat('pt-PT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

export function NotificationBell({ className }: { className?: string }) {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()
  const query = useQuery({
    queryKey: notificationsQueryKey,
    queryFn: async () => NotificationsResponseSchema.parse(await apiRequestEnvelope<unknown>('/v1/account/notifications')),
    refetchInterval: 60_000,
  })
  const invalidate = () => queryClient.invalidateQueries({ queryKey: notificationsQueryKey })
  const markRead = useMutation({
    mutationFn: (id: string) => apiRequest<unknown>(`/v1/account/notifications/${encodeURIComponent(id)}/read`, { method: 'POST' }),
    onSettled: invalidate,
  })
  const markAll = useMutation({
    mutationFn: () => apiRequest<unknown>('/v1/account/notifications/read-all', { method: 'POST' }),
    onSettled: invalidate,
  })

  const unread = query.data?.meta.unread ?? 0
  const items = query.data?.data ?? []
  const label = unread > 0 ? `Notificações, ${unread} por ler` : 'Notificações'

  function openItem(item: Notification) {
    if (!item.read_at) markRead.mutate(item.id)
    setOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={label}
          className={cn('relative flex size-11 items-center justify-center rounded-lg text-navy hover:bg-[#f3f5f7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand transition-colors duration-150 ease-out', className)}
        >
          <Bell className="size-5" aria-hidden="true" />
          {unread > 0 ? (
            <span aria-hidden="true" className="absolute top-1.5 right-1.5 flex min-w-5 items-center justify-center rounded-full bg-[#c42b1c] px-1 text-2xs font-bold leading-5 text-white">
              {unread > 9 ? '9+' : unread}
            </span>
          ) : null}
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[min(360px,calc(100vw-32px))] p-0">
        <div className="flex items-center justify-between gap-3 border-b border-[var(--surface-border)] px-4 py-3">
          <p className="font-bold text-navy">Notificações</p>
          {unread > 0 ? (
            <button type="button" disabled={markAll.isPending} onClick={() => markAll.mutate()} className="min-h-11 rounded-lg px-2 text-sm font-semibold text-brand hover:underline disabled:opacity-50">
              Marcar todas como lidas
            </button>
          ) : null}
        </div>
        {query.isError ? (
          <p role="alert" className="px-4 py-6 text-sm text-danger">Não foi possível carregar as notificações.</p>
        ) : items.length === 0 ? (
          <p className="px-4 py-6 text-sm text-[#525252]">{query.isLoading ? 'A carregar…' : 'Sem notificações.'}</p>
        ) : (
          <ul className="max-h-96 overflow-y-auto">
            {items.map((item) => (
              <li key={item.id} className="border-b border-[var(--surface-border)] last:border-b-0">
                <Link to={item.link || '/recomendacoes'} onClick={() => openItem(item)} className="flex gap-3 px-4 py-3 hover:bg-[#f7f9fc] focus-visible:bg-[#f7f9fc] focus-visible:outline-none transition-colors duration-150 ease-out">
                  <span aria-hidden="true" className={cn('mt-1.5 size-2 shrink-0 rounded-full', item.read_at ? 'bg-transparent' : 'bg-brand')} />
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-navy">{item.title}{item.read_at ? null : <span className="sr-only"> (por ler)</span>}</span>
                    <span className="block text-sm text-[#525252]">{item.body}</span>
                    <span className="mt-1 block text-xs text-[#656565]">{timeFormat.format(new Date(item.updated_at))}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </PopoverContent>
    </Popover>
  )
}
