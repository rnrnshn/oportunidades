import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { ShieldCheck } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { useGiveConsent } from '@/features/profile/api'
import { ApiError } from '@/lib/api-client'

interface ConsentPanelProps {
  version: string
  headingRef?: React.Ref<HTMLHeadingElement>
}

// The text names version `version`; change CurrentConsentVersion in the API whenever this text changes.
export function ConsentPanel({ version, headingRef }: ConsentPanelProps) {
  const [accepted, setAccepted] = useState(false)
  const consent = useGiveConsent()

  return (
    <section aria-labelledby="consent-title" className="rounded-xl border border-[var(--surface-border)] bg-white p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <ShieldCheck className="mt-0.5 size-5 shrink-0 text-brand" aria-hidden="true" />
        <div className="min-w-0">
          <h2 id="consent-title" ref={headingRef} tabIndex={-1} className="text-lg font-bold text-navy outline-none">Recomendações de emprego</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-6 text-[#525252]">
            <li>Ao dar o seu consentimento, o Utilizador autoriza o Oportunidades a tratar os dados do seu perfil com a finalidade de lhe recomendar ofertas de emprego, com periodicidade diária.</li>
            <li>Para efeitos de comparação com as ofertas de emprego, os dados do perfil, com exclusão do nome e do endereço de correio electrónico, são transmitidos a um prestador de serviços de inteligência artificial que actua por conta e sob instruções do Oportunidades.</li>
            <li>Caso o Utilizador submeta o seu CV, este é processado pelo referido prestador exclusivamente para o preenchimento do formulário do perfil, não sendo conservado após esse processamento.</li>
            <li>O Utilizador pode, a qualquer momento e nesta página, retirar o consentimento ou eliminar o perfil e as recomendações, sem prejuízo da licitude do tratamento efectuado com base no consentimento anteriormente dado.</li>
          </ol>
          <p className="mt-3 text-sm text-[#525252]">
            Para mais informações, consulte a <Link to="/privacidade" className="font-semibold text-brand hover:underline">Política de Privacidade</Link>. Versão {version}.
          </p>
          <label className="mt-4 flex min-h-11 cursor-pointer items-center gap-3 text-sm font-medium text-navy">
            <Checkbox checked={accepted} onCheckedChange={(value) => setAccepted(value === true)} />
            Li e aceito as condições acima e autorizo o tratamento dos meus dados para efeitos de recomendações de emprego.
          </label>
          {consent.isError ? (
            <p role="alert" className="mt-2 text-sm text-danger">
              {consent.error instanceof ApiError ? consent.error.message : 'Não foi possível guardar. Tenta novamente.'}
            </p>
          ) : null}
          <Button type="button" className="mt-4" disabled={!accepted || consent.isPending} onClick={() => consent.mutate(version)}>
            {consent.isPending ? 'A guardar…' : 'Dar consentimento'}
          </Button>
        </div>
      </div>
    </section>
  )
}
