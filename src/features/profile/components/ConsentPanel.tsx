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
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-[#525252]">
            <li>Usamos os dados do teu perfil para te recomendar vagas de emprego todos os dias.</li>
            <li>Os dados do perfil, sem o teu nome nem email, são enviados a um serviço de inteligência artificial (Anthropic, com o modelo Claude) para comparar com as vagas.</li>
            <li>Se enviares o teu CV, ele é lido por esse serviço para preencher o formulário e não fica guardado.</li>
            <li>Podes retirar o consentimento ou apagar o perfil a qualquer momento nesta página.</li>
          </ul>
          <p className="mt-3 text-sm text-[#525252]">
            Lê a <Link to="/privacidade" className="font-semibold text-brand hover:underline">política de privacidade</Link>. Versão {version}.
          </p>
          <label className="mt-4 flex min-h-11 cursor-pointer items-center gap-3 text-sm font-medium text-navy">
            <Checkbox checked={accepted} onCheckedChange={(value) => setAccepted(value === true)} />
            Aceito que os meus dados sejam usados para recomendações.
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
