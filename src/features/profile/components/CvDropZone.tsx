import { useId, useRef, useState, type DragEvent } from 'react'
import { FileText } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { MAX_CV_BYTES, useParseCV, type ProfileFields } from '@/features/profile/api'
import { ApiError } from '@/lib/api-client'
import { cn } from '@/lib/utils'

interface CvDropZoneProps {
  enabled: boolean
  onDraft: (draft: ProfileFields) => void
  onNeedConsent: () => void
}

function errorMessage(error: unknown) {
  if (error instanceof ApiError) return error.message
  if (error instanceof Error && error.message) return error.message
  return 'Não foi possível ler o CV. Preenche o perfil manualmente.'
}

export function CvDropZone({ enabled, onDraft, onNeedConsent }: CvDropZoneProps) {
  const inputId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const [localError, setLocalError] = useState('')
  const parse = useParseCV()

  function handleFile(file: File | undefined) {
    parse.reset()
    setLocalError('')
    if (!file) return
    if (file.size > MAX_CV_BYTES) {
      setLocalError('O CV pode ter no máximo 5 MB.')
      return
    }
    if (file.type && file.type !== 'application/pdf') {
      setLocalError('O CV tem de ser um ficheiro PDF.')
      return
    }
    parse.mutate(file, { onSuccess: (draft) => onDraft(draft) })
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setDragging(false)
    if (enabled) handleFile(event.dataTransfer.files[0])
  }

  const error = localError || (parse.isError ? errorMessage(parse.error) : '')

  return (
    <section aria-labelledby="cv-title" className="rounded-xl border border-[var(--surface-border)] bg-white p-5 sm:p-6">
      <h2 id="cv-title" className="text-lg font-bold text-navy">Preencher com o CV</h2>
      <div
        onDragOver={(event) => { event.preventDefault(); if (enabled) setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={cn(
          'mt-4 flex flex-col items-center gap-3 rounded-lg border border-dashed border-[var(--field-border)] bg-[#f7f9fc] p-6 text-center transition-colors duration-150 ease-out',
          dragging && 'border-[var(--field-focus)] bg-[#edf4ff]',
        )}
      >
        <FileText className="size-8 text-brand" aria-hidden="true" />
        <p className="text-sm text-[#525252]">{enabled ? 'Arrasta o teu CV em PDF para aqui (máximo 5 MB).' : 'Aceita as condições para lermos o teu CV.'}</p>
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept="application/pdf"
          className="sr-only"
          disabled={!enabled || parse.isPending}
          onChange={(event) => { handleFile(event.target.files?.[0]); event.target.value = '' }}
        />
        <Button type="button" variant="outline" disabled={parse.isPending} onClick={() => (enabled ? inputRef.current?.click() : onNeedConsent())}>
          {parse.isPending ? 'A ler o CV…' : 'Escolher ficheiro'}
        </Button>
      </div>
      {error ? <p role="alert" className="mt-3 text-sm text-danger">{error}</p> : null}
      {parse.isSuccess ? <p role="status" className="mt-3 text-sm font-medium text-[#176b3a]">Formulário preenchido com o CV. Revê os dados e guarda.</p> : null}
    </section>
  )
}
