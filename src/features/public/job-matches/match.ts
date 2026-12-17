import type { OpportunityDetail } from '@/features/public/opportunities/api-detail'

export type Preferences = { experience: string; role: string; location: string; remote: boolean }

const normalize = (value: string) =>
  value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

const searchable = (value: string) => ` ${normalize(value).replace(/[^a-z0-9]+/g, ' ').trim()} `
const words = (value: string) => new Set(searchable(value).trim().split(/\s+/).filter(Boolean))
const STOP_WORDS = new Set([
  'para', 'como', 'sobre', 'esta', 'este', 'essa', 'esse', 'qual', 'quais', 'mais', 'anos',
  'experiencia', 'experiencias', 'trabalho', 'trabalhar', 'profissional', 'profissionais',
  'conhecimentos', 'formacao', 'capacidade', 'competencias', 'responsavel', 'requisitos',
  'requerida', 'requerido', 'equipa', 'equipe', 'empresa', 'candidato', 'candidatoa',
  'candidatos', 'candidatura', 'oportunidade', 'disponibilidade', 'superior', 'licenciatura',
  'atencao', 'detalhe', 'portugues', 'ingles', 'comunicacao', 'organizacao',
  'processo', 'processos', 'tarefas', 'atividades', 'actividades', 'management',
  'experience', 'skills', 'required', 'working', 'bachelor', 'candidate', 'opportunity',
  'application', 'company', 'responsible', 'requirements', 'ability', 'professional',
])

const SKILL_SIGNALS = {
  wallets: ['carteiras digitais', 'carteira digital', 'carteiras móveis', 'carteira móvel', 'mobile wallet', 'digital wallet', 'e-wallet'],
  digitalPayments: ['pagamentos digitais', 'pagamentos móveis', 'pagamentos electrónicos', 'pagamentos eletrônicos', 'pagamentos online', 'processamento de pagamentos', 'digital payments', 'mobile payments', 'payment gateway', 'payment processing', 'merchant payments'],
  digitalBanking: ['banca digital', 'serviços financeiros digitais', 'produtos financeiros digitais', 'digital banking', 'digital financial services', 'fintech', 'internet banking', 'mobile banking'],
  customerOnboarding: ['integração de clientes', 'integração de novos clientes', 'integração de lojistas', 'integração de comerciantes', 'adesão de clientes', 'customer onboarding', 'user onboarding', 'digital onboarding', 'onboarding digital', 'onboarding de clientes', 'merchant onboarding', 'client onboarding'],
  customerJourney: ['jornada do cliente', 'jornadas do cliente', 'jornada de utilizadores', 'jornada do utilizador', 'jornada digital', 'jornadas digitais', 'customer journey', 'user journey', 'experiência do cliente', 'customer experience'],
  userResearch: ['pesquisa com utilizadores', 'pesquisa de utilizadores', 'investigação com utilizadores', 'pesquisa com usuários', 'user research', 'ux research', 'entrevistas com utilizadores', 'user interviews', 'testes de usabilidade', 'usability testing'],
  productDesign: ['design de produto', 'designer de produto', 'design de interface', 'design de interfaces', 'design de interação', 'design de interacção', 'product design', 'product designer', 'interaction design', 'interaction designer', 'ux design', 'ux designer', 'ui design', 'ui designer', 'ux ui', 'ui ux', 'figma', 'wireframes', 'wireframing', 'prototipagem'],
  productManagement: ['gestão de produto', 'gestão de produtos', 'product management', 'product owner', 'gestor de produto', 'roadmap de produto', 'product roadmap'],
  requirementsAnalysis: ['análise de requisitos', 'levantamento de requisitos', 'documentação funcional', 'requisitos funcionais', 'business analysis', 'requirements gathering', 'requirements analysis', 'analista de negócios'],
  dataReports: ['análise de dados', 'organização de dados', 'recolha de dados', 'verificação de dados', 'relatórios de dados', 'data analysis', 'data collection', 'data entry', 'entrada de dados', 'monitoria e avaliação', 'power bi'],
  spreadsheets: ['folhas de cálculo', 'folha de cálculo', 'planilhas', 'spreadsheet', 'spreadsheets', 'excel', 'google sheets'],
  sql: ['sql', 'mysql', 'postgresql', 'sql server'],
  technicalSupport: ['apoio técnico', 'suporte técnico', 'help desk', 'helpdesk', 'technical support', 'it support', 'resolução de incidentes', 'incident management'],
  networks: ['redes informáticas', 'redes de computadores', 'administração de redes', 'computer networks', 'network administration', 'networking', 'cisco'],
  softwareEngineering: ['desenvolvimento de software', 'desenvolvimento web', 'engenharia de software', 'software development', 'web development', 'software engineering', 'javascript', 'typescript', 'python', 'react', 'next.js'],
  qualityAssurance: ['controlo de qualidade', 'controle de qualidade', 'garantia de qualidade', 'quality assurance', 'quality control', 'testes de software', 'software testing', 'testes de aceitação', 'uat'],
  accounting: ['contabilidade', 'contabilista', 'accounting', 'reconciliação bancária', 'bank reconciliation', 'demonstrações financeiras', 'financial statements'],
  logistics: ['gestão logística', 'logística', 'supply chain', 'cadeia de abastecimento', 'gestão de stocks', 'gestão de estoque', 'inventory management'],
  procurement: ['aprovisionamento', 'aquisições', 'procurement', 'gestão de compras', 'gestão de fornecedores'],
  customerService: ['atendimento ao cliente', 'atendimento a clientes', 'apoio ao cliente', 'atendimento ao público', 'customer service', 'customer support', 'call center'],
  sales: ['vendas', 'gestão comercial', 'gestão de vendas', 'sales management', 'sales representative', 'representante comercial', 'prospecção de clientes'],
  digitalMarketing: ['marketing digital', 'digital marketing', 'gestão de redes sociais', 'social media management', 'criação de conteúdos', 'content creation', 'google analytics', 'seo'],
  projectManagement: ['gestão de projectos', 'gestão de projetos', 'project management', 'gestor de projectos', 'coordenação de projectos', 'project coordinator'],
  humanResources: ['recursos humanos', 'human resources', 'gestão de pessoas', 'recrutamento e selecção', 'recruitment and selection'],
  publicHealth: ['saúde pública', 'public health', 'epidemiologia', 'saúde comunitária', 'community health'],
  nursing: ['enfermagem', 'enfermeiro', 'enfermeira', 'nursing', 'assistência de enfermagem'],
  education: ['docência', 'didáctica', 'didática', 'pedagogia', 'gestão escolar', 'ensino primário', 'primary education', 'classroom teaching'],
  construction: ['engenharia civil', 'civil engineering', 'gestão de obras', 'supervisão de obras', 'construction management', 'autocad'],
  agriculture: ['agronomia', 'agronomy', 'produção agrícola', 'agricultural production', 'gestão agrícola', 'segurança alimentar', 'food security'],
} satisfies Record<string, string[]>

type Skill = keyof typeof SKILL_SIGNALS
type Term = { label: string; term: string }
type Signal = { skill: Skill; matches: Term[] }

const SIGNALS = (Object.keys(SKILL_SIGNALS) as Skill[]).map((skill): Signal => ({
  skill,
  matches: SKILL_SIGNALS[skill].map((label) => ({ label, term: searchable(label) })),
}))

// A related signal can explain why experience is useful, but cannot satisfy a stated requirement.
const RELATED_SKILLS: Partial<Record<Skill, readonly Skill[]>> = {
  wallets: ['digitalPayments', 'digitalBanking'],
  digitalPayments: ['wallets', 'digitalBanking'],
  customerOnboarding: ['customerJourney'],
  customerJourney: ['customerOnboarding'],
  userResearch: ['productDesign'],
  spreadsheets: ['dataReports'],
}
const EXACT_MATCH_SKILLS = new Set<Skill>(['sql', 'softwareEngineering', 'qualityAssurance'])
const SPECIFIC_REQUIREMENTS = new Set([
  'excel', 'google sheets', 'figma', 'power bi', 'sql', 'sql server', 'mysql', 'postgresql',
  'javascript', 'typescript', 'python', 'react', 'next js', 'cisco', 'autocad', 'google analytics',
])

type AdvertPart = { text: string; terms: string; weight: number; requirement?: boolean }
type AdvertSignal = { part: AdvertPart; label: string; term: string }
type SupportedReason = { evidence: string; reason: string; score: number }

function cleanText(value: string) {
  return value.replace(/<\/?(?:p|li|div|br|h[1-6]|ul|ol)\b[^>]*>/gi, '\n')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;|&#160;/g, ' ')
    .replace(/&amp;/g, '&')
}

function splitAdvert(value: string) {
  return cleanText(value).split(/[\n;•]+/).map((part) => part.replace(/\s+/g, ' ').trim()).filter(Boolean)
}

function candidateTerms(experience: string) {
  return searchable(experience
    .replace(/\S+@\S+|https?:\/\/\S+/gi, ' ')
    .split(/[;.!?\n]+|\b(?:mas|porém|contudo|but|however)\b/i)
    .filter((part) => !/\b(?:sem\s+(?:experiencia|conhecimentos?)|nao\s+(?:tenho|possuo|utilizei|trabalhei)|no\s+experience|never\s+(?:used|worked)|(?:quero|pretendo|ainda a|learning to)\s+aprender)\b/.test(normalize(part)))
    .join(' '))
}

function cvSignals(terms: string) {
  return SIGNALS
    .map(({ skill, matches }) => ({ skill, matches: matches.filter(({ term }) => terms.includes(term)) }))
    .filter(({ matches }) => matches.length)
}

function advertParts(job: OpportunityDetail): AdvertPart[] {
  return [
    ...splitAdvert(job.requirements ?? '').map((text) => ({ text, weight: 3, requirement: true })),
    ...splitAdvert(job.description).map((text) => ({ text, weight: 2 })),
    { text: job.title, weight: 1 },
  ].map((part) => ({ ...part, terms: searchable(part.text) }))
}

function advertSignals(parts: AdvertPart[]) {
  const result = new Map<Skill, AdvertSignal>()
  for (const { skill, matches } of SIGNALS) {
    for (const part of parts) {
      const match = matches.find(({ term }) => part.terms.includes(term))
      if (!match) continue
      result.set(skill, { ...match, part })
      break
    }
  }
  return result
}

function advertExcerpt(part: AdvertPart, fallback: string) {
  return part.text.length <= 132 ? part.text.replace(/[.!?]+$/, '') : fallback
}

function getSupportedReasons(candidate: ReturnType<typeof cvSignals>, advert: Map<Skill, AdvertSignal>) {
  const accepted = new Set<Skill>()
  const reasons: SupportedReason[] = []

  for (const { skill, matches } of candidate) {
    const need = advert.get(skill)
    if (!need) continue
    // A shared broad category alone cannot turn one specialised tool into another.
    const exact = matches.find(({ term }) => need.term === term)
    if (!exact && EXACT_MATCH_SKILLS.has(skill)) continue
    const { label } = exact ?? matches[0]
    accepted.add(skill)
    reasons.push({
      evidence: label,
      reason: `O teu CV menciona «${label}». No anúncio, a vaga inclui «${advertExcerpt(need.part, need.label)}».`,
      score: (exact ? 8 : 6) + need.part.weight,
    })
  }

  for (const { skill, matches: [{ label }] } of candidate) {
    if (accepted.has(skill)) continue
    const related = RELATED_SKILLS[skill]?.find((key) => advert.has(key) && !accepted.has(key))
    const need = related && advert.get(related)
    if (!related || !need) continue
    accepted.add(related)
    reasons.push({
      evidence: label,
      reason: `A experiência descrita no CV em «${label}» pode ajudar nesta parte da vaga: «${advertExcerpt(need.part, need.label)}».`,
      score: 4 + need.part.weight,
    })
  }

  return reasons.filter((reason, index) => reasons.findIndex((other) => other.reason === reason.reason) === index)
    .sort((a, b) => b.score - a.score)
}

function fallbackReason(parts: AdvertPart[], candidateWords: Set<string>): SupportedReason | undefined {
  for (const part of parts) {
    const terms = [...words(part.text)].filter((term) => term.length >= 5 && !STOP_WORDS.has(term) && candidateWords.has(term))
    if (terms.length < 2 && (candidateWords.size > 4 || !terms.some((term) => term.length >= 7))) continue
    const evidence = terms.slice(0, 2).join(' e ')
    return {
      evidence,
      reason: `O CV e o anúncio mencionam «${evidence}». No anúncio: «${advertExcerpt(part, evidence)}».`,
      score: Math.min(terms.length, 3) + part.weight,
    }
  }
}

function requirementToCheck(parts: AdvertPart[], terms: string, candidateWords: Set<string>, candidate: ReturnType<typeof cvSignals>) {
  const requirements = parts.filter((part) => part.requirement)
  const skillGap = requirements.find((part) => {
    const required = SIGNALS.flatMap(({ skill, matches }) =>
      matches.filter(({ term }) => part.terms.includes(term)).map(({ term }) => ({ term, skill })))

    return required.length > 0 && required.every(({ term, skill }) =>
      !terms.includes(term) && (
        SPECIFIC_REQUIREMENTS.has(term.trim()) || !candidate.some((signal) => signal.skill === skill)
      ))
  })
  if (skillGap) return skillGap.text

  return requirements.find((part) => {
    if (SIGNALS.some(({ matches }) => matches.some(({ term }) => part.terms.includes(term)))) return false
    const required = [...words(part.text)].filter((word) => word.length >= 4 && !STOP_WORDS.has(word))
    return required.length > 0 && required.every((word) => !candidateWords.has(word))
  })?.text
}

export function matchJobs(jobs: OpportunityDetail[], preferences: Preferences) {
  const terms = candidateTerms(preferences.experience)
  const experience = words(terms)
  const candidate = cvSignals(terms)
  const role = [...words(preferences.role)].filter((word) => word.length >= 3 && !STOP_WORDS.has(word))
  const location = normalize(preferences.location.trim())
  const today = new Date().toISOString().slice(0, 10)

  return jobs.flatMap((job) => {
    if (!job.is_active || job.type !== 'emprego') return []
    if (job.deadline && job.deadline.slice(0, 10) < today) return []
    if (!preferences.remote && job.is_remote) return []
    const local = Boolean(location && normalize(job.location ?? '').includes(location))
    if (location && !local && !job.is_remote) return []

    const parts = advertParts(job)
    const signals = getSupportedReasons(candidate, advertSignals(parts))
    const fallback = signals.length === 0 ? fallbackReason(parts, experience) : undefined
    const supported = fallback ? [fallback] : signals
    const title = words(job.title)
    const roleMatches = role.some((word) => title.has(word))
    if (!supported.length && !roleMatches) return []

    const reasons = [
      ...supported.map(({ reason }) => reason),
      ...(roleMatches ? ['O título da vaga corresponde à função que procuras.'] : []),
      ...(local ? ['A vaga fica na localização que escolheste.'] : []),
      ...(job.is_remote ? ['A vaga permite trabalho remoto.'] : []),
    ]
    const evidence = [...new Set(supported.map(({ evidence }) => evidence))]
    const check = requirementToCheck(parts, terms, experience, candidate)
    const score = supported.slice(0, 3).reduce((total, reason) => total + reason.score, 0) + Number(roleMatches) * 2 + Number(local)
    return [{ job, reasons: reasons.slice(0, 2), check, evidence, score }]
  }).sort((a, b) => b.score - a.score || (a.job.deadline ?? '9999').localeCompare(b.job.deadline ?? '9999')).slice(0, 6)
}

export type JobMatch = ReturnType<typeof matchJobs>[number]
