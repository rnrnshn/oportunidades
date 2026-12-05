import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Sparkles } from 'lucide-react'
import { z } from 'zod'

import { Button } from '@/components/ui/button'
import { AuthDialog } from '@/features/auth/AuthDialog'
import { useCurrentUser } from '@/features/auth/use-current-user'
import { RecommendationsPage } from '@/features/public/recommendations-page'
import { apiRequest } from '@/lib/api-client'
import type { SignInMode } from '@/lib/auth-store'
import { DASHBOARD_FOR_YOU_URL, DASHBOARD_PROFILE_URL } from '@/lib/site'

const ConsentSchema = z.object({ consent: z.object({ given: z.boolean() }) })

// /recomendacoes: the quiz for everyone. Job matches and the profile are in the dashboard, so the
// callout links there: sign up, create the profile, or open "Para ti".
export function ForYouPage() {
  const { data: user, isLoading: userLoading } = useCurrentUser()
  const profile = useQuery({
    queryKey: ['profile', 'consent'],
    queryFn: async () => ConsentSchema.parse(await apiRequest<unknown>('/v1/account/profile')),
    enabled: Boolean(user),
  })
  const [authMode, setAuthMode] = useState<SignInMode | null>(null)

  let action = null
  if (!userLoading && !user) {
    action = <Button type="button" className="bg-brand text-white hover:bg-brand-dark" onClick={() => setAuthMode('signup')}>Cria conta para receber vagas para ti</Button>
  } else if (user && profile.data?.consent.given) {
    action = <Button asChild className="bg-brand text-white hover:bg-brand-dark"><a href={DASHBOARD_FOR_YOU_URL}>Ver vagas para ti</a></Button>
  } else if (user && (profile.data || profile.isError)) {
    action = <Button asChild className="bg-brand text-white hover:bg-brand-dark"><a href={DASHBOARD_PROFILE_URL}>Criar o meu perfil</a></Button>
  }

  return (
    <>
      <RecommendationsPage
        notice={
          action ? (
            <section className="mb-8 flex flex-col gap-4 rounded-xl bg-[#f7f9fc] p-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="flex items-center gap-2 font-bold text-navy">
                <Sparkles className="size-5 shrink-0 text-brand" aria-hidden="true" />
                Recebe vagas escolhidas para ti
              </p>
              {action}
            </section>
          ) : null
        }
      />
      <AuthDialog mode={authMode} open={Boolean(authMode)} onOpenChange={(open) => { if (!open) setAuthMode(null) }} onSwitchMode={setAuthMode} />
    </>
  )
}
