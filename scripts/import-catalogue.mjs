import { readFile } from 'node:fs/promises'
import { parseArgs } from 'node:util'
import { z } from 'zod'

const sourceUrl = z.url({ protocol: /^https$/ })
const text = z.string().trim().min(1)
const opening = z.object({
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  source_url: sourceUrl,
  source_published_at: z.union([z.iso.date(), z.iso.datetime({ offset: true })]).optional(),
  deadline_precision: z.literal('date').optional(),
  editorial_note: text.optional(),
  on_hold: z.boolean().optional(),
  cms: z.strictObject({
    title: text,
    type: z.enum(['emprego', 'estagio', 'bolsa', 'intercambio', 'workshop', 'competicao']),
    entity_name: text,
    description: text,
    requirements: text.optional(),
    country: text,
    location: text.optional(),
    area: text.optional(),
    language: text.optional(),
    degree_level: text.optional(),
    program_area: text.optional(),
    coverage: z.array(text).optional(),
    deadline: z.iso.datetime({ offset: true }),
    apply_url: sourceUrl,
    external_url_label: text.optional(),
  }),
})

const catalogueSchema = z.object({ checked_on: z.iso.date(), opportunities: z.array(opening).min(1) })
const cmsIdentity = z.object({ id: text, title: text, entity_name: text, type: text })
const cmsPage = z.object({ data: z.array(cmsIdentity), meta: z.object({ total_pages: z.number().int().nonnegative() }) })
const cmsDraft = z.object({ data: cmsIdentity.extend({ is_active: z.literal(false), verified: z.literal(false) }) })
const cmsPath = '/v1/cms/opportunities'

function identity(item) {
  const normalize = (value) => value.normalize('NFD').replace(/\p{M}/gu, '').trim().toLowerCase()
  return JSON.stringify([item.title, item.entity_name, item.type].map(normalize))
}

function client(base, token) {
  const url = new URL(base)
  const loopback = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)
  if (
    (url.protocol !== 'https:' && !(loopback && url.protocol === 'http:')) ||
    url.username || url.password || url.pathname !== '/' || url.search || url.hash
  ) {
    throw new Error('Indica a origem HTTPS da API ou uma origem HTTP local.')
  }

  return async (path, payload) => {
    const response = await fetch(new URL(path, url), {
      method: payload ? 'POST' : 'GET',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
        ...(payload ? { 'Content-Type': 'application/json' } : {}),
      },
      body: payload ? JSON.stringify(payload) : undefined,
      redirect: 'error',
      signal: AbortSignal.timeout(15_000),
    })
    if (!response.ok) throw new Error(`A API devolveu HTTP ${response.status} em ${path.split('?')[0]}.`)
    return response.json()
  }
}

async function findExisting(request, payload) {
  const query = new URLSearchParams({ q: payload.title, type: payload.type, per_page: '100', page: '1' })
  const key = identity(payload)
  for (let page = 1; ; page++) {
    query.set('page', String(page))
    const raw = await request(`${cmsPath}?${query}`)
    // The local demonstration API wraps paginated CMS results in one extra data envelope.
    const result = cmsPage.parse(Array.isArray(raw?.data) ? raw : raw?.data)
    const existing = result.data.find((item) => identity(item) === key)
    if (existing || page >= result.meta.total_pages) return existing
  }
}

async function main() {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: {
      'create-drafts': { type: 'boolean' },
      'api-url': { type: 'string' },
    },
  })
  if (positionals.length !== 1) {
    throw new Error('Uso: node scripts/import-catalogue.mjs <ficheiro.json> [--create-drafts --api-url <origem>]')
  }

  const { opportunities } = catalogueSchema.parse(JSON.parse(await readFile(positionals[0], 'utf8')))
  if (new Set(opportunities.map(({ slug }) => slug)).size !== opportunities.length ||
      new Set(opportunities.map(({ cms }) => identity(cms))).size !== opportunities.length) {
    throw new Error('O ficheiro contém oportunidades duplicadas.')
  }

  const create = values['create-drafts']
  const token = process.env.OPORTUNIDADES_CMS_TOKEN?.trim()
  if (create && (!values['api-url'] || !token)) {
    throw new Error('Para criar rascunhos, indica --api-url e disponibiliza OPORTUNIDADES_CMS_TOKEN.')
  }
  const request = create ? client(values['api-url'], token) : undefined
  for (const entry of opportunities) {
    const { slug, cms, on_hold, editorial_note } = entry
    if (on_hold) {
      console.log(`Em espera · ${slug}${editorial_note ? ` · ${editorial_note}` : ''}`)
      continue
    }
    if (Date.parse(cms.deadline) <= Date.now()) {
      console.log(`Prazo terminado · ${slug}`)
      continue
    }
    if (!request) {
      console.log(`Elegível para rascunho · ${slug}`)
      continue
    }

    const existing = await findExisting(request, cms)
    if (existing) {
      console.log(`Já existe · ${slug} · ${existing.id}`)
      continue
    }
    const { data } = cmsDraft.parse(await request(cmsPath, cms))
    console.log(`Rascunho criado · ${slug} · ${data.id}`)
  }
}

main().catch((error) => {
  // A validation or transport error might contain submitted fields. Report only the controlled summary.
  const message = error instanceof z.ZodError
    ? `Dados incompatíveis com o contrato do catálogo ou do CMS (${error.issues[0]?.path.join('.') || 'resposta'}).`
    : error instanceof Error ? error.message : 'A importação falhou.'
  console.error(message)
  process.exitCode = 1
})
