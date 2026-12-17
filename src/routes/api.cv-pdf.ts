import { createFileRoute } from '@tanstack/react-router'

const MAX_PDF_BYTES = 10_000_000

export const Route = createFileRoute('/api/cv-pdf')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { hostname } = new URL(request.url)
        if (!import.meta.env.DEV || !['localhost', '127.0.0.1', '[::1]'].includes(hostname)) {
          return new Response(null, { status: 404 })
        }
        if (process.platform !== 'darwin') {
          return Response.json({ error: 'A leitura de PDF está indisponível. Tenta mais tarde.' }, { status: 503 })
        }
        if (request.headers.get('content-type') !== 'application/pdf') {
          return Response.json({ error: 'Anexa um ficheiro PDF.' }, { status: 415 })
        }
        if (Number(request.headers.get('content-length')) > MAX_PDF_BYTES) {
          return Response.json({ error: 'Anexa um PDF com até 10 MB.' }, { status: 413 })
        }

        const pdf = Buffer.from(await request.arrayBuffer())
        if (pdf.byteLength > MAX_PDF_BYTES) {
          return Response.json({ error: 'Anexa um PDF com até 10 MB.' }, { status: 413 })
        }
        if (pdf.subarray(0, 1024).indexOf('%PDF-') === -1) {
          return Response.json({ error: 'O ficheiro não é um PDF válido.' }, { status: 422 })
        }

        const { extractLocalPdfText } = await import('@/features/public/job-matches/extract-local-pdf')
        try {
          const text = (await extractLocalPdfText(pdf)).trim()
          if (text.length < 10) {
            return Response.json({ error: 'Não encontrámos texto no PDF. Anexa uma versão com texto seleccionável e sem palavra-passe.' }, { status: 422 })
          }
          return Response.json({ text }, { headers: { 'Cache-Control': 'no-store' } })
        } catch {
          return Response.json({ error: 'Não foi possível ler o PDF. Experimenta outro ficheiro.' }, { status: 422 })
        }
      },
    },
  },
})
