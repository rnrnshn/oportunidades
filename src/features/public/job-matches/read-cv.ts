import { z } from 'zod'

const ReadCvResponse = z.object({ text: z.string().trim().min(10) })
const readerEndpoint = import.meta.env.VITE_CV_READER_URL?.trim()
const extensions = readerEndpoint ? ['.pdf', '.docx'] : import.meta.env.DEV ? ['.pdf'] : []

export const cvFileAccept = extensions.join(',')
export function validateCvFile(file: File): string | null {
  if (!extensions.some((extension) => file.name.toLowerCase().endsWith(extension))) {
    return readerEndpoint ? 'Escolhe um CV em PDF ou Word (.docx).' : 'Escolhe um CV em PDF.'
  }
  if (!file.size) return 'O ficheiro está vazio. Anexa outro CV.'
  if (file.size > 10_000_000) return 'O CV excede 10 MB. Anexa um ficheiro mais pequeno.'
  return null
}

export async function readCv(file: File): Promise<string> {
  const error = validateCvFile(file)
  if (error) throw new Error(error)

  const response = await (readerEndpoint
    ? sendToCvReader(readerEndpoint, file)
    : fetch('/api/cv-pdf', { method: 'POST', headers: { 'Content-Type': 'application/pdf' }, body: file })
  ).catch(() => {
    throw new Error('Não foi possível verificar o CV. Tenta anexá-lo novamente.')
  })
  if (!response.ok) {
    const errorBody = await response.json().catch(() => null)
    const localError = z.object({ error: z.string() }).safeParse(errorBody)
    throw new Error(!readerEndpoint && localError.success ? localError.data.error : 'Não foi possível ler o CV. Experimenta outro ficheiro.')
  }
  const result = ReadCvResponse.safeParse(await response.json().catch(() => null))
  if (!result.success) throw new Error('Não encontrámos texto suficiente neste CV.')
  return result.data.text
}

function sendToCvReader(endpoint: string, file: File): Promise<Response> {
  const body = new FormData()
  body.set('cv', file)
  return fetch(endpoint, { method: 'POST', body })
}
