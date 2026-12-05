import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'

import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { AccountLayout } from '@/features/account/components/account-layout'
import { useCurrentUser } from '@/features/auth/use-current-user'
import { useProfile, useSaveProfile, type Profile } from '@/features/profile/api'
import { toFormValues, toUpdate } from '@/features/profile/profile-form'

// The two real notification settings live on the student profile (/v1/account/profile):
// job recommendations (needs consent) and the daily email summary. /perfil edits the same fields.

const LEGACY_STORAGE_KEY = 'oportunidades-notifications'

export function NotificationsPage() {
  const { data: user, isLoading } = useCurrentUser()
  const profile = useProfile()

  // Earlier versions kept unused preferences in the browser; drop them.
  useEffect(() => {
    try {
      window.localStorage.removeItem(LEGACY_STORAGE_KEY)
    } catch {
      // Storage can be unavailable (private mode); nothing to clean up then.
    }
  }, [])

  if (isLoading) return <main id="main-content" className="mx-auto min-h-dvh max-w-6xl px-5 py-12" role="status">A carregar…</main>
  if (!user) return <main id="main-content" className="mx-auto min-h-dvh max-w-6xl px-5 py-12"><h1 className="text-2xl font-bold text-navy">Notificações</h1><a href="/" className="mt-6 inline-flex min-h-11 items-center font-semibold text-brand hover:underline">Entrar</a></main>

  return (
    <AccountLayout active="notifications" title="Notificações" user={user}>
      {profile.isLoading ? (
        <p role="status" className="text-sm text-[#525252]">A carregar…</p>
      ) : profile.isError || !profile.data ? (
        <div role="alert" className="max-w-2xl">
          <p className="font-bold text-navy">Não foi possível carregar as preferências</p>
          <Button type="button" variant="outline" className="mt-4" onClick={() => void profile.refetch()}>Tentar novamente</Button>
        </div>
      ) : !profile.data.consent.given ? (
        <section className="max-w-2xl">
          <p className="text-sm text-navy">Para receberes recomendações de emprego e o resumo diário por email, cria o teu perfil e dá o teu consentimento.</p>
          <Button asChild className="mt-4 bg-brand text-white hover:bg-brand-dark"><Link to="/perfil">Criar o meu perfil</Link></Button>
        </section>
      ) : (
        <PreferencesForm key={`${profile.data.matching_enabled}-${profile.data.notify_email}`} profile={profile.data} />
      )}
    </AccountLayout>
  )
}

function PreferencesForm({ profile }: { profile: Profile }) {
  const save = useSaveProfile()
  const [matching, setMatching] = useState(profile.matching_enabled)
  const [email, setEmail] = useState(profile.notify_email)
  const dirty = matching !== profile.matching_enabled || email !== profile.notify_email

  function submit() {
    save.mutate(toUpdate({ ...toFormValues(profile, profile), matching_enabled: matching, notify_email: email }))
  }

  return (
    <form className="max-w-2xl" onSubmit={(event) => { event.preventDefault(); submit() }}>
      <fieldset className="divide-y divide-[#d7dce3]">
        <legend className="sr-only">Escolher notificações</legend>
        <label className="flex min-h-16 cursor-pointer items-center justify-between gap-4 py-3 text-sm font-medium text-navy">
          Recomendações de emprego
          <Checkbox checked={matching} onCheckedChange={(checked) => { save.reset(); setMatching(checked === true) }} aria-label="Recomendações de emprego" />
        </label>
        <label className="flex min-h-16 cursor-pointer items-center justify-between gap-4 py-3 text-sm font-medium text-navy">
          Resumo diário por email
          <Checkbox checked={email} onCheckedChange={(checked) => { save.reset(); setEmail(checked === true) }} aria-label="Resumo diário por email" />
        </label>
      </fieldset>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={!dirty || save.isPending} className="bg-brand text-white hover:bg-brand-dark">
          {save.isPending ? 'A guardar…' : 'Guardar preferências'}
        </Button>
        {save.isSuccess ? <p role="status" className="text-sm font-medium text-[#176b3a]">Preferências guardadas.</p> : null}
        {save.isError ? <p role="alert" className="text-sm text-danger">Não foi possível guardar. Tenta novamente.</p> : null}
      </div>
    </form>
  )
}
