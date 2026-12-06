import { FileText, Search, UserRound } from 'lucide-react'

import { Button } from '@/components/ui/button'
import type { SignInMode } from '@/lib/auth-store'

const HOW = [
  { Icon: UserRound, text: 'Cria a tua conta ou entra.' },
  { Icon: FileText, text: 'Carrega o teu CV e revê o perfil. Leva poucos minutos.' },
  { Icon: Search, text: 'Vê as vagas e as empresas que combinam com o teu perfil, com o porquê de cada uma.' },
]

export function AccountStep({ onAuth }: { onAuth: (mode: SignInMode) => void }) {
  return (
    <section aria-labelledby="account-step-title">
      <h2 id="account-step-title" tabIndex={-1} className="outline-none text-xl font-bold text-navy">Começa por criar a tua conta</h2>
      <ol className="mt-5 space-y-3">
        {HOW.map(({ Icon, text }) => (
          <li key={text} className="flex items-start gap-3 text-sm leading-6 text-[#363636]">
            <Icon className="mt-0.5 size-5 shrink-0 text-brand" aria-hidden="true" />
            {text}
          </li>
        ))}
      </ol>
      <div className="mt-7 flex flex-col gap-3 sm:flex-row">
        <Button type="button" className="min-h-12 bg-brand px-6 text-white hover:bg-brand-dark" onClick={() => onAuth('signup')}>Criar conta</Button>
        <Button type="button" variant="outline" className="min-h-12 px-6" onClick={() => onAuth('login')}>Já tenho conta</Button>
      </div>
    </section>
  )
}
