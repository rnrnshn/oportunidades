import { useRef, useState, type Ref } from 'react'
import { FileText } from 'lucide-react'
import { cn } from '@/lib/utils'
import { cvFileAccept } from './read-cv'

interface CvUploadProps {
  cvInput: Ref<HTMLInputElement>
  fileName?: string
  saved: boolean
  reading: boolean
  cvError: string | null
  onAttach: (file: File) => void
  onMultipleFiles: (file: File) => void
}

export function CvUpload({ cvInput, fileName, saved, reading, cvError, onAttach, onMultipleFiles }: CvUploadProps) {
  const [draggingCv, setDraggingCv] = useState(false)
  const dragDepth = useRef(0)

  return (
    <div className={cn('relative', !fileName && 'mx-auto sm:max-w-90')}>
      <input
        ref={cvInput} id="match-cv" type="file" className="peer sr-only" accept={cvFileAccept} disabled={reading}
        aria-invalid={Boolean(cvError)} aria-describedby={cvError ? 'match-cv-error' : undefined}
        aria-label={saved ? 'Actualizar CV guardado' : fileName ? 'Substituir CV' : 'Anexar o meu CV'}
        onChange={(event) => {
          const selected = event.currentTarget.files?.[0]
          if (!selected) return
          event.currentTarget.value = ''
          onAttach(selected)
        }}
      />
      <label
        htmlFor="match-cv"
        onDragEnter={(event) => {
          if (!event.dataTransfer.types.includes('Files')) return
          event.preventDefault()
          if (reading) return
          dragDepth.current += 1
          setDraggingCv(true)
        }}
        onDragOver={(event) => {
          if (!event.dataTransfer.types.includes('Files')) return
          event.preventDefault()
          event.dataTransfer.dropEffect = reading ? 'none' : 'copy'
        }}
        onDragLeave={() => {
          dragDepth.current = Math.max(0, dragDepth.current - 1)
          if (dragDepth.current === 0) setDraggingCv(false)
        }}
        onDrop={(event) => {
          event.preventDefault()
          dragDepth.current = 0
          setDraggingCv(false)
          if (reading) return
          const [file] = Array.from(event.dataTransfer.files)
          if (!file) return
          if (event.dataTransfer.files.length > 1) {
            onMultipleFiles(file)
            return
          }
          onAttach(file)
        }}
        className={cn(
          'flex w-full cursor-pointer items-center rounded-xl px-4 py-3 transition-colors duration-150 ease-out peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-brand-blue',
          draggingCv && 'outline-2 outline-offset-4 outline-brand-blue',
          !fileName || draggingCv
            ? 'min-h-20 justify-center bg-primary text-center text-xl font-semibold text-white shadow-sm hover:bg-primary/90'
            : 'min-h-18 gap-3 border border-[#dbe4ef] bg-white text-navy',
          fileName && !draggingCv && cvError && 'border-[#b42318]',
          reading && 'cursor-wait',
        )}
      >
        {!fileName || draggingCv ? (
          <span>{draggingCv ? 'Larga aqui o teu CV' : 'Anexar o meu CV'}</span>
        ) : (
          <>
            <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-[#edf4ff] text-brand-blue">
              <FileText aria-hidden="true" className="size-5" />
            </span>
            <span className="min-w-0 flex-1">
              {saved && <span className="block text-sm text-[#525252]">CV guardado</span>}
              <span className="block wrap-anywhere font-semibold">{fileName}</span>
            </span>
            {!reading && <span className="shrink-0 text-sm font-semibold text-brand-blue">{saved ? 'Actualizar CV' : 'Substituir'}</span>}
          </>
        )}
      </label>
      {!fileName && <p className="mt-3 hidden text-center text-sm text-[#525252] sm:pointer-fine:block">ou arrasta o teu CV para aqui</p>}
    </div>
  )
}
