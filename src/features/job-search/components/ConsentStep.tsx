import { Link } from '@tanstack/react-router'
import { useRef, useState, type DragEvent } from 'react'
import { FileText, PenLine } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { validateProfileCv, useGiveConsent, useGivePartnerConsent, useParseCV, type Profile, type ProfileFields } from '@/features/job-search/api'
import { ConditionsDialog, PARTNER_CONSENT_TEXT } from '@/features/job-search/components/Conditions'
import { legalLinkClass } from '@/features/legal/LegalPage'
import { ApiError } from '@/lib/api-client'
import { cn } from '@/lib/utils'

interface ConsentStepProps {
  profile: Profile
  // onStart keeps the page on this step while consent is saved and the CV is read
  // (saving consent alone would otherwise move the page on to the profile).
  onStart: () => void
  // draft is the profile read from the CV, or null when the student fills it in by hand.
  onDone: (draft: ProfileFields | null) => void
}

function message(error: unknown, fallback: string) {
  if (error instanceof ApiError || (error instanceof Error && error.message)) return error.message
  return fallback
}

// Step 2: accept the conditions (required) and the partner consent (optional), then give a CV or skip it.
// Consent is granted before the CV is sent, because reading the CV needs it.
export function ConsentStep({ profile, onStart, onDone }: ConsentStepProps) {
  const consentCurrent = profile.consent.given && profile.consent.version === profile.consent.current_version
  const [accepted, setAccepted] = useState(consentCurrent)
  const [partner, setPartner] = useState(profile.partner_consent.given)
  const [conditionsOpen, setConditionsOpen] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const giveConsent = useGiveConsent()
  const givePartner = useGivePartnerConsent()
  const parse = useParseCV()
  const busy = giveConsent.isPending || givePartner.isPending || parse.isPending

  async function grant() {
    if (!profile.consent.given || profile.consent.version !== profile.consent.current_version) {
      await giveConsent.mutateAsync(profile.consent.current_version)
    }
    if (partner && !profile.partner_consent.given) await givePartner.mutateAsync(profile.partner_consent.current_version)
  }

  async function handleFile(file: File | undefined) {
    setError('')
    if (!file || !accepted || busy) return
    const validationError = validateProfileCv(file)
    if (validationError) return setError(validationError)
    onStart()
    try {
      await grant()
      onDone(await parse.mutateAsync(file))
    } catch (err) {
      setError(message(err, 'Não foi possível ler o CV. Podes preencher o perfil à mão.'))
    }
  }

  async function manual() {
    setError('')
    onStart()
    try {
      await grant()
      onDone(null)
    } catch (err) {
      setError(message(err, 'Não foi possível guardar. Tenta novamente.'))
    }
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setDragging(false)
    void handleFile(event.dataTransfer.files[0])
  }

  return (
    <section aria-labelledby="consent-step-title" className="space-y-6">
      <div>
        <h2 id="consent-step-title" tabIndex={-1} className="outline-none text-xl font-bold text-navy">Condições</h2>
        <p className="mt-2 text-sm leading-6 text-[#525252]">Usamos o teu perfil para comparar com as vagas publicadas. Se anexares um CV, o serviço de leitura usa-o para preencher um rascunho. Podes preencher o perfil à mão. Consulta a <Link to="/privacidade" target="_blank" rel="noopener" className={legalLinkClass}>Política de Privacidade</Link>.</p>
      </div>

      <div className="space-y-4 rounded-xl border border-[var(--surface-border)] p-4 sm:p-5">
        <label className="flex cursor-pointer items-start gap-3 text-sm font-medium leading-6 text-navy">
          <Checkbox className="mt-1" checked={accepted} disabled={consentCurrent} onCheckedChange={(value) => setAccepted(value === true)} />
          <span>
            Li e aceito as{' '}
            <button type="button" className="font-semibold text-brand underline-offset-2 hover:underline" onClick={() => setConditionsOpen(true)}>condições das recomendações</button>.
          </span>
        </label>
        <label className="flex cursor-pointer items-start gap-3 text-sm leading-6 text-[#363636]">
          <Checkbox className="mt-1" checked={partner} onCheckedChange={(value) => setPartner(value === true)} />
          <span>{PARTNER_CONSENT_TEXT} <span className="text-[#525252]">(Opcional)</span></span>
        </label>
      </div>

      <div
        onDragOver={(event) => { event.preventDefault(); if (accepted) setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          'flex flex-col items-center gap-3 rounded-xl border border-dashed border-[var(--field-border)] bg-[#f7f9fc] px-5 py-8 text-center transition-colors duration-150 ease-out',
          dragging && 'border-[var(--field-focus)] bg-[#edf4ff]',
          !accepted && 'opacity-60',
        )}
      >
        <FileText className="size-8 text-brand" aria-hidden="true" />
        <p className="text-sm text-[#363636]">{accepted ? 'Arrasta o teu CV em PDF para aqui (máximo 5 MB).' : 'Aceita as condições para carregares o teu CV.'}</p>
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,application/pdf"
          aria-label="CV em PDF"
          className="sr-only"
          tabIndex={-1}
          disabled={!accepted || busy}
          onChange={(event) => { void handleFile(event.target.files?.[0]); event.target.value = '' }}
        />
        <Button type="button" className="min-h-12 bg-brand px-6 text-white hover:bg-brand-dark" disabled={!accepted || busy} onClick={() => inputRef.current?.click()}>
          {parse.isPending ? 'A ler o teu CV…' : 'Carregar CV'}
        </Button>
      </div>
      {parse.isPending ? <p role="status" className="text-center text-sm text-[#525252]">A ler o teu CV. Demora alguns segundos.</p> : null}
      {error ? <p role="alert" className="text-sm text-danger">{error}</p> : null}

      <div className="text-center">
        <button
          type="button"
          disabled={!accepted || busy}
          onClick={() => void manual()}
          className="inline-flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-brand hover:underline disabled:pointer-events-none disabled:opacity-50"
        >
          <PenLine className="size-4" aria-hidden="true" />
          Prefiro preencher à mão
        </button>
      </div>
      <ConditionsDialog open={conditionsOpen} onOpenChange={setConditionsOpen} version={profile.consent.current_version} />
    </section>
  )
}
