import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link, useParams, useSearch } from '@tanstack/react-router'

import { TaskPage } from '@/components/layout/TaskPage'
import { Button } from '@/components/ui/button'
import { ListingError } from '@/components/ui/listing-state'
import { AuthDialog } from '@/features/auth/AuthDialog'
import { getMentor, MentorNotFoundError, type Mentor } from '@/features/public/mentorship/api'
import { MentorRequestContent } from '@/features/public/mentorship/components/MentorRequestContent'
import { useMentorRequest } from '@/features/public/mentorship/hooks/use-mentor-request'
import type { SignInMode } from '@/lib/auth-store'

export function MentorRequestPage() {
  const { slug } = useParams({ from: '/mentoria/pedir/$slug' })
  const { horario } = useSearch({ from: '/mentoria/pedir/$slug' })
  const { data: mentor, isLoading, error, refetch } = useQuery({ queryKey: ['mentor', slug], queryFn: () => getMentor(slug), retry: (count, err) => !(err instanceof MentorNotFoundError) && count < 2 })

  if (isLoading) return <TaskPage title="Pedir mentoria" backTo="/mentoria" backLabel="Voltar aos mentores"><p role="status" className="text-sm text-[#525252]">A carregar…</p></TaskPage>
  if (error instanceof MentorNotFoundError) return <TaskPage title="Mentor não encontrado" backTo="/mentoria" backLabel="Voltar aos mentores"><Button asChild><Link to="/mentoria">Ver mentores</Link></Button></TaskPage>
  if (error || !mentor) return <TaskPage title="Pedir mentoria" backTo="/mentoria" backLabel="Voltar aos mentores"><ListingError onRetry={() => void refetch()} /></TaskPage>

  return <MentorRequestPageContent key={mentor.id} mentor={mentor} preferredSlot={horario} />
}

function MentorRequestPageContent({ mentor, preferredSlot }: { mentor: Mentor; preferredSlot?: string }) {
  const [authMode, setAuthMode] = useState<SignInMode | null>(null)
  const request = useMentorRequest(mentor, preferredSlot)

  return (
    <TaskPage title={request.isSuccess ? 'Pedido enviado' : `Pedir mentoria a ${mentor.name}`} backTo={`/mentoria/${mentor.id}`} backLabel="Voltar ao perfil">
      <div className="max-w-xl rounded-xl border border-[var(--surface-border)] p-5 sm:p-7">
        <MentorRequestContent mentor={mentor} request={request} onSignIn={() => setAuthMode('login')} />
      </div>
      <AuthDialog mode={authMode} open={Boolean(authMode)} onOpenChange={(open) => { if (!open) setAuthMode(null) }} onSwitchMode={setAuthMode} />
    </TaskPage>
  )
}
