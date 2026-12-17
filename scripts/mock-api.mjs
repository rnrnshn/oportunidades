import { createServer } from 'node:http'
import { randomUUID } from 'node:crypto'
import { groupRegistrationSchema, mentorApplicationSchema } from '../src/features/public/mentorship/schemas/intake.ts'
import { newsletterSubscriptionSchema } from '../src/features/newsletter/schemas/subscription.ts'
import {
  articles, consent, courses, dateAt, matches, mentors, opportunities, person, profile, reports, sessions, universities,
} from './mock-content.mjs'

const host = 'localhost'
const port = Number(process.env.OPORTUNIDADES_LOCAL_API_PORT ?? 8080)
const publicUrl = 'http://localhost:3001'
const origins = new Set([3000, 3001, 3011].flatMap((port) => [
  `http://localhost:${port}`, `http://127.0.0.1:${port}`,
]))
const sessionCookie = 'oportunidades_local_session'
const seedPassword = 'Oportunidades2026!'
const otp = '123456'
const accounts = new Map([[person.id, { user: person, profile, password: seedPassword }]])
const bookmarks = new Map([[person.id, new Set([opportunities[0].id, opportunities[4].id])]])
const uploads = new Map()
const newsletterSubscriptions = new Map()
const mentorApplications = new Map()
const groupRegistrations = new Map()
const groupSessions = [
  { id: 'ingles-marketing', title: 'Inglês para Marketing', topic: 'Marketing e comunicação', level: 'Intermédio', days: 5, time: '10:00', capacity: 8 },
  { id: 'ingles-tecnologia', title: 'Inglês para Tecnologia', topic: 'Produto e programação', level: 'Básico–intermédio', days: 9, time: '18:00', capacity: 10 },
  { id: 'ingles-entrevistas', title: 'Inglês para Entrevistas', topic: 'Carreira e recrutamento', level: 'Intermédio', days: 12, time: '17:30', capacity: 0 },
].map(({ days, time, ...session }) => ({ ...session, starts_at: `${dateAt(days)}T${time}:00+02:00` }))

function groupAvailability(sessionId) {
  const session = groupSessions.find(({ id }) => id === sessionId)
  if (!session) return undefined
  const { capacity, ...details } = session
  const requests = [...groupRegistrations.values()].filter(({ session_id }) => session_id === sessionId)
  return { ...details, registration_open: Date.parse(session.starts_at) > Date.now(), available_places: Math.max(0, capacity - requests.length) }
}

const externalAffiliation = {
  id: 'cooperativa-ponte-sul', name: 'Cooperativa Ponte Sul', agency: false, score: 78, status: 'new', computed_at: dateAt(-1),
  reason: 'A equipa trabalha com relatórios de operações e recolha de dados.',
  vacancies: [{ id: 'operacoes', title: 'Assistente de Operações', url: 'https://example.org/', deadline: dateAt(18) }],
}
let resetAccount = person.id

const publicCollections = {
  '/v1/opportunities': opportunities, '/v1/articles': articles, '/v1/catalog/courses': courses,
  '/v1/catalog/universities': universities, '/v1/mentorship/mentors': mentors,
}
const adminCollections = {
  '/v1/cms/opportunities': opportunities, '/v1/cms/articles': articles, '/v1/cms/courses': courses,
  '/v1/cms/universities': universities, '/v1/admin/reports': reports, '/v1/mentorship/sessions': sessions,
}

function json(response, status, body) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' })
  response.end(JSON.stringify(body))
}
const success = (response, data, status = 200) => json(response, status, { data })
const problem = (response, status, code, message) => json(response, status, { error: { code, message } })
const missing = (response) => problem(response, 404, 'NOT_FOUND', 'Não encontrámos este registo.')

function pageOf(records, query) {
  const per_page = Math.min(100, Math.max(1, Number(query.get('per_page')) || 20))
  const page = Math.max(1, Number(query.get('page')) || 1)
  return {
    data: records.slice((page - 1) * per_page, page * per_page),
    meta: { total: records.length, page, per_page, total_pages: Math.max(1, Math.ceil(records.length / per_page)) },
  }
}

function filterRecords(records, query) {
  const fields = { type: 'type', active: 'is_active', verified: 'verified', status: 'status', level: 'level', university_id: 'university_id', entity_type: 'entity_type' }
  const term = query.get('q')?.toLocaleLowerCase('pt') ?? ''
  return records.filter((record) => (
    Object.entries(fields).every(([key, field]) => !query.has(key) || String(record[field]) === query.get(key)) &&
    (!term || `${record.title ?? record.name ?? ''} ${record.entity_name ?? ''}`.toLocaleLowerCase('pt').includes(term))
  ))
}

function serialize(record) {
  const data = { ...record }
  for (const field of ['cover_image_url', 'campus_image_url', 'hero_image_url', 'logo_url']) {
    if (typeof data[field] === 'string' && data[field].startsWith('/')) data[field] = `${publicUrl}${data[field]}`
  }
  return data
}

function getAccount(request) {
  const cookie = request.headers.cookie?.split('; ').find((value) => value.startsWith(`${sessionCookie}=`))?.slice(sessionCookie.length + 1)
  const id = cookie ?? request.headers.authorization?.replace(/^Bearer local-/, '') ?? person.id
  return accounts.get(id)
}

function setSession(response, id) {
  response.setHeader('Set-Cookie', `${sessionCookie}=${id}; HttpOnly; SameSite=Lax; Path=/; Max-Age=86400`)
}

function loginReply(response, user) {
  setSession(response, user.id)
  success(response, { user, access_token: `local-${user.id}`, expires_in: 86400 })
}

async function bytes(request) {
  const chunks = []
  let count = 0
  for await (const chunk of request) {
    count += chunk.length
    if (count > 12 * 1024 * 1024) throw new RangeError('Ficheiro demasiado grande.')
    chunks.push(chunk)
  }
  return Buffer.concat(chunks)
}

async function input(request) {
  const body = await bytes(request)
  return body.length ? JSON.parse(body.toString('utf8')) : {}
}

function updateConsent(account, key, given) {
  account.profile[key] = { ...consent, given, at: given ? dateAt(0) : null }
}

async function handleAuth(request, response, path) {
  const account = getAccount(request)
  if (path === '/v1/auth/refresh') {
    if (!account) return problem(response, 401, 'UNAUTHORIZED', 'Inicia sessão para continuar.')
    return success(response, { access_token: `local-${account.user.id}` })
  }
  const body = await input(request)
  if (path === '/v1/auth/login') {
    const entry = [...accounts.values()].find(({ user }) => user.email === body.email)
    if (!entry || entry.password !== body.password) return problem(response, 401, 'INCORRECT_PASSWORD', 'O email ou a palavra-passe está incorrecto.')
    return loginReply(response, entry.user)
  }
  if (path === '/v1/auth/register') {
    if ([...accounts.values()].some(({ user }) => user.email === body.email)) return problem(response, 409, 'EMAIL_EXISTS', 'Já existe uma conta com este email.')
    const user = { id: randomUUID(), email: body.email, name: body.name, role: 'user' }
    const newProfile = { ...structuredClone(profile), exists: false, ready: false, last_matched_at: null, consent: { ...consent, given: false, at: null } }
    accounts.set(user.id, { user, profile: newProfile, password: body.password })
    return loginReply(response, user)
  }
  if (path === '/v1/auth/logout') setSession(response, 'signed-out')
  if (path === '/v1/auth/forgot-password') {
    resetAccount = [...accounts.values()].find(({ user }) => user.email === body.email)?.user.id
    return success(response, { message: 'Verifica o teu email.', debug_token: otp })
  }
  if (path === '/v1/auth/reset-password') {
    const entry = accounts.get(resetAccount)
    if (body.token !== otp || !entry) return problem(response, 400, 'INVALID_TOKEN', 'O código é inválido ou expirou.')
    entry.password = body.new_password
    resetAccount = undefined
  }
  if (path === '/v1/auth/verify-email' && body.token !== otp) return problem(response, 400, 'INVALID_TOKEN', 'O código é inválido ou expirou.')
  return success(response, { message: 'Operação concluída.' })
}

async function handleAccount(request, response, path, query) {
  const account = getAccount(request)
  if (!account) return problem(response, 401, 'UNAUTHORIZED', 'Inicia sessão para continuar.')
  const method = request.method
  const { user } = account
  if (path === '/v1/account/me') {
    if (method === 'PATCH') Object.assign(user, await input(request))
    return success(response, user)
  }
  if (path === '/v1/account/logout-all') {
    setSession(response, 'signed-out')
    return success(response, { message: 'Sessões terminadas.' })
  }
  if (path === '/v1/account/password') {
    const body = await input(request)
    if (body.current_password !== account.password) return problem(response, 400, 'INCORRECT_PASSWORD', 'A palavra-passe actual está incorrecta.')
    account.password = body.new_password
    return success(response, { message: 'Palavra-passe alterada.' })
  }
  if (path.startsWith('/v1/account/profile')) {
    if (path.endsWith('/cv/parse')) {
      await bytes(request)
      return success(response, profile)
    }
    if (path.endsWith('/partner-consent')) updateConsent(account, 'partner_consent', method === 'POST')
    else if (path.endsWith('/consent')) updateConsent(account, 'consent', method === 'POST')
    else if (method === 'PUT') Object.assign(account.profile, await input(request), { exists: true, ready: true })
    else if (method === 'DELETE') account.profile = { ...structuredClone(profile), exists: false, ready: false, last_matched_at: null, consent: { ...consent, given: false, at: null } }
    return success(response, account.profile)
  }
  if (path.startsWith('/v1/account/saved')) {
    const saved = bookmarks.get(user.id) ?? new Set()
    bookmarks.set(user.id, saved)
    if (method === 'GET') return success(response, opportunities.filter(({ id }) => saved.has(id)))
    const id = path.split('/').at(-1)
    if (!opportunities.some((opportunity) => opportunity.id === id)) return missing(response)
    if (method === 'PUT') saved.add(id)
    if (method === 'DELETE') saved.delete(id)
    return success(response, null)
  }
  if (path === '/v1/account/matches') {
    const dismissed = query.get('status') === 'dismissed'
    const records = matches.filter((record) => (record.status === 'dismissed') === dismissed)
    const companies = (externalAffiliation.status === 'dismissed') === dismissed ? [externalAffiliation] : []
    return json(response, 200, { ...pageOf(records, query), companies })
  }
  if (path === '/v1/account/matches/refresh') {
    account.profile.last_matched_at = new Date().toISOString()
    account.profile.match_pending = false
    return success(response, { ranked: matches.length, pending: 0, companies: 1 })
  }
  if (path.startsWith('/v1/account/matches/') || path.startsWith('/v1/account/company-matches/')) {
    const id = path.split('/').at(-1)
    const record = [...matches, externalAffiliation].find((item) => item.id === id)
    if (!record) return missing(response)
    record.status = (await input(request)).status
    return success(response, record)
  }
  if (path === '/v1/account/events') return success(response, null)
  return missing(response)
}

async function handleCollection(request, response, path, query, prefix, records, admin) {
  const [id, action] = path.slice(prefix.length).split('/').filter(Boolean)
  if (request.method === 'GET' && !id) {
    const result = pageOf(filterRecords(records, query).map(serialize), query)
    return admin ? success(response, result) : json(response, 200, result)
  }
  const record = records.find((item) => item.id === id || item.slug === id)
  if (request.method === 'GET') {
    if (!record) return missing(response)
    const data = serialize(record)
    if (prefix.endsWith('/universities')) data.courses = courses.filter((item) => item.university_id === record.id)
    return success(response, data)
  }
  if (!admin) return missing(response)
  const body = await input(request)
  if (request.method === 'POST' && !id) {
    const creator = getAccount(request)?.user.id ?? person.id
    const newRecord = {
      id: randomUUID(),
      slug: String(body.slug || body.title || body.name || '').normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
      author_id: creator, published_by: creator, created_by: creator, reporter_id: creator, requester_id: creator,
      ...body,
    }
    if (prefix === '/v1/cms/opportunities') Object.assign(newRecord, { is_active: false, verified: false })
    if (records === sessions || records === reports) newRecord.status = 'pending'
    records.unshift(newRecord)
    return success(response, serialize(newRecord), 201)
  }
  if (!record) return missing(response)
  const patch = {
    publish: { status: 'published', published_at: dateAt(0) }, unpublish: { status: 'draft' }, archive: { status: 'archived' },
    verify: { verified: true }, reject: { verified: false }, deactivate: { is_active: false },
  }
  Object.assign(record, patch[action] ?? body)
  return success(response, serialize(record))
}

function dashboard(path, response) {
  const pendingReports = reports.filter(({ status }) => status === 'pending')
  const pendingJobs = opportunities.filter(({ verified }) => !verified)
  if (path.endsWith('/analytics')) {
    return success(response, {
      content_over_time: [28, 21, 14, 7, 0].map((days, index) => ({ date: dateAt(-days), articles: index + 1, opportunities: index * 3 + 2 })),
      opportunities_by_type: [...new Set(opportunities.map(({ type }) => type))].map((label) => ({ label, count: opportunities.filter(({ type }) => type === label).length })),
      opportunities_by_status: [{ label: 'Publicadas', count: opportunities.length - pendingJobs.length }, { label: 'Por verificar', count: pendingJobs.length }],
    })
  }
  return success(response, {
    counts: { articles: articles.length, opportunities: opportunities.length, pending_reports: pendingReports.length, pending_mentorship_sessions: sessions.filter(({ status }) => status === 'pending').length },
    recent_pending_reports: pendingReports, recent_unverified_opportunities: pendingJobs,
  })
}

async function handleUpload(request, response, path) {
  if (path.endsWith('/presign') || path.endsWith('/confirm')) {
    const body = await input(request)
    const key = body.path ?? randomUUID()
    const url = `http://localhost:${port}/local-files/${key}`
    return success(response, { path: key, upload_url: url, public_url: url })
  }
  const key = path.split('/').at(-1)
  if (request.method === 'PUT') {
    const type = request.headers['content-type']
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(type)) return problem(response, 415, 'UNSUPPORTED_TYPE', 'Escolhe uma imagem PNG, JPEG ou WebP.')
    uploads.set(key, { type, body: await bytes(request) })
    response.writeHead(204).end()
    return
  }
  const file = uploads.get(key)
  if (!file) return missing(response)
  response.writeHead(200, { 'Content-Type': file.type, 'X-Content-Type-Options': 'nosniff' }).end(file.body)
}

async function subscribeToNewsletter(request, response) {
  const parsed = newsletterSubscriptionSchema.safeParse(await input(request))
  if (!parsed.success) return problem(response, 400, 'INVALID_INPUT', 'Verifica os dados e tenta novamente.')

  const { email, name, wantsWhatsApp, whatsapp } = parsed.data
  const previous = newsletterSubscriptions.get(email)
  newsletterSubscriptions.set(email, { name, email, whatsapp: wantsWhatsApp ? whatsapp : previous?.whatsapp })
  return success(response, { registered: true }, 201)
}

function registerPending(response, records, key, data) {
  if (records.has(key)) return success(response, { status: 'pending' })
  records.set(key, { ...data, status: 'pending', created_at: new Date().toISOString() })
  return success(response, { status: 'pending' }, 201)
}

async function registerMentorApplication(request, response) {
  const parsed = mentorApplicationSchema.safeParse(await input(request))
  if (!parsed.success) return problem(response, 400, 'INVALID_INPUT', 'Verifica os dados e tenta novamente.')
  return registerPending(response, mentorApplications, parsed.data.email, parsed.data)
}

async function registerMentorshipGroup(request, response) {
  const parsed = groupRegistrationSchema.safeParse(await input(request))
  if (!parsed.success) return problem(response, 400, 'INVALID_INPUT', 'Verifica os dados e tenta novamente.')

  const { session_id: sessionId, email } = parsed.data
  const session = groupAvailability(sessionId)
  if (!session) return missing(response)
  const key = `${sessionId}:${email}`
  if (groupRegistrations.has(key)) return success(response, { status: 'pending' })
  if (!session.registration_open || session.available_places === 0) return problem(response, 409, 'GROUP_UNAVAILABLE', 'As inscrições para esta sessão estão fechadas.')
  return registerPending(response, groupRegistrations, key, parsed.data)
}

const server = createServer(async (request, response) => {
  const url = new URL(request.url, `http://${host}:${port}`)
  const path = decodeURIComponent(url.pathname)
  const { origin } = request.headers
  if (origin && !origins.has(origin)) return problem(response, 403, 'ORIGIN_NOT_ALLOWED', 'Origem não permitida.')
  if (origin) {
    response.setHeader('Access-Control-Allow-Origin', origin)
    response.setHeader('Access-Control-Allow-Credentials', 'true')
    response.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
    response.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, PUT, DELETE, OPTIONS')
    response.setHeader('Vary', 'Origin')
  }
  if (request.method === 'OPTIONS') return response.writeHead(204).end()
  try {
    if (path === '/v1/newsletter/subscriptions' && request.method === 'POST') return await subscribeToNewsletter(request, response)
    if (path === '/v1/mentorship/applications' && request.method === 'POST') return await registerMentorApplication(request, response)
    if (path === '/v1/mentorship/group-sessions' && request.method === 'GET') return success(response, groupSessions.map(({ id }) => groupAvailability(id)))
    if (path === '/v1/mentorship/group-registrations' && request.method === 'POST') return await registerMentorshipGroup(request, response)
    if (path === '/health') return success(response, { status: 'ok' })
    if (path.startsWith('/local-files/') || path.startsWith('/v1/uploads/')) return await handleUpload(request, response, path)
    if (path.startsWith('/v1/auth/') && request.method === 'POST') return await handleAuth(request, response, path)
    if (path.startsWith('/v1/account/')) return await handleAccount(request, response, path, url.searchParams)
    if (path.startsWith('/v1/admin/dashboard')) return dashboard(path, response)
    if (path === '/v1/reports' && request.method === 'POST') return await handleCollection(request, response, path, url.searchParams, path, reports, true)
    const matchesPath = (prefix) => path === prefix || path.startsWith(`${prefix}/`)
    for (const [prefix, records] of Object.entries(adminCollections)) {
      if (matchesPath(prefix)) return await handleCollection(request, response, path, url.searchParams, prefix, records, true)
    }
    const moderation = path.match(/^\/v1\/admin\/(articles|opportunities)\/[^/]+\/[^/]+$/)
    if (moderation) {
      const prefix = `/v1/admin/${moderation[1]}`
      return await handleCollection(request, response, path, url.searchParams, prefix, moderation[1] === 'articles' ? articles : opportunities, true)
    }
    for (const [prefix, records] of Object.entries(publicCollections)) {
      if (matchesPath(prefix)) {
        const visible = prefix === '/v1/articles' ? records.filter(({ status }) => status === 'published') : records
        return await handleCollection(request, response, path, url.searchParams, prefix, visible, false)
      }
    }
    return missing(response)
  } catch (error) {
    const clientError = error instanceof SyntaxError || error instanceof RangeError
    return problem(response, clientError ? 400 : 500, clientError ? 'INVALID_INPUT' : 'INTERNAL_ERROR', clientError ? 'Verifica os dados e tenta novamente.' : 'Não foi possível concluir este pedido.')
  }
})

server.listen(port, host, () => console.log(`API local disponível em http://${host}:${port}`))
