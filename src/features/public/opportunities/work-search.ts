import type { Opportunity } from './types'

export type WorkSearch = {
  q?: string
  local?: string
  locais?: string[]
  modalidade?: string[]
  contrato?: string[]
  experiencia?: string[]
  ordem?: 'deadline' | 'title'
  pagina?: number
}

export const WORK_PAGE_SIZE = 12

function readText(value: unknown) {
  return typeof value === 'string' ? value.trim().slice(0, 120) || undefined : undefined
}

function readList(value: unknown) {
  const values = (Array.isArray(value) ? value : [value]).map(readText).filter((item) => item !== undefined)
  return values.length ? [...new Set(values)].slice(0, 20) : undefined
}

export function validateWorkSearch(search: Record<string, unknown>): WorkSearch {
  const page = typeof search.pagina === 'string' && /^\d+$/.test(search.pagina)
    ? Number(search.pagina)
    : search.pagina
  return {
    q: readText(search.q),
    local: readText(search.local),
    locais: readList(search.locais),
    modalidade: readList(search.modalidade),
    contrato: readList(search.contrato),
    experiencia: readList(search.experiencia),
    ordem: search.ordem === 'deadline' || search.ordem === 'title' ? search.ordem : undefined,
    pagina: typeof page === 'number' && Number.isSafeInteger(page) && page > 1 ? page : undefined,
  }
}

function normalize(value: string) {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
}

export function filterWorkCatalogue(opportunities: Opportunity[], search: WorkSearch) {
  const query = normalize(search.q ?? '')
  const place = normalize(search.local ?? '')
  const matches = opportunities.filter((item) => {
    if (query && !normalize(`${item.title} ${item.entityName} ${item.area ?? ''}`).includes(query)) return false
    if (place && !normalize(`${item.location ?? ''} ${item.country}`).includes(place)) return false
    if (search.locais?.length && !search.locais.includes(item.location ?? '')) return false
    if (search.modalidade?.length && !search.modalidade.includes(item.workMode ?? '')) return false
    if (search.contrato?.length && !search.contrato.includes(item.contractType ?? '')) return false
    if (search.experiencia?.length && !search.experiencia.includes(item.experienceLevel ?? '')) return false
    return true
  })
  if (search.ordem === 'title') matches.sort((a, b) => a.title.localeCompare(b.title, 'pt'))
  if (search.ordem === 'deadline') matches.sort((a, b) => (a.deadline ?? '9999').localeCompare(b.deadline ?? '9999'))
  return matches
}


export function workListingSeo(search: WorkSearch, path: string) {
  const noIndex = Boolean(search.q || search.local || search.locais || search.modalidade || search.contrato || search.experiencia || search.ordem)
  return {
    noIndex,
    path: !noIndex && search.pagina ? `${path}?pagina=${search.pagina}` : path,
  }
}
