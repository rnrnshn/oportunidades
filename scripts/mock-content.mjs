import { mockHomeScholarships } from '../src/features/public/home/mock-data.ts'
import { mockOpportunityDetails } from '../src/features/public/opportunities/mock-details.ts'
import { mockArticleDetails } from '../src/features/public/articles/mock-details.ts'
import { mockMentors } from '../src/features/public/mentorship/mock-mentors.ts'
import { courses, universities } from './university-catalogue.mjs'
import editorialCatalogue from './catalogue/opportunities-2026-12-17.json' with { type: 'json' }

export { courses, universities }

export const dateAt = (days) => new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10)
export const person = {
  id: 'amelia-mucavele',
  name: 'Amélia Mucavele',
  email: 'amelia@example.test',
  role: 'admin',
  saved_cv: {
    file_name: 'Amélia Mucavele — CV.pdf',
    text: 'Analista júnior em Maputo. Experiência com Excel, recolha de dados, redes, suporte técnico, atendimento, análise de requisitos e documentação funcional.',
  },
}

export const consent = { given: true, version: '1', current_version: '1', at: dateAt(-6) }
export const profile = {
  exists: true, matching_enabled: true, notify_email: false, consent, partner_consent: { ...consent, given: false, at: null },
  location: 'Maputo', country_code: 'MZ', open_to_remote: true, degree_level: 'licenciatura', institution: 'Universidade Eduardo Mondlane',
  course: 'Informática', graduation_year: 2025, areas: ['tecnologia'], skills: ['Excel', 'Recolha de dados', 'Suporte técnico'],
  languages: ['Português', 'Inglês'], summary: 'Apoio equipas na recolha de dados, preparação de relatórios e suporte a utilizadores.',
  experience: [{ title: 'Assistente de operações', organization: 'Cooperativa Ponte Sul', start: '2025-02', end: '2026-08', description: 'Preparei relatórios mensais e apoiei a equipa de atendimento.' }],
  match_pending: false, last_matched_at: dateAt(-1), ready: true, missing: [], searches_left: 3, next_search_at: null,
}

const baseOpportunity = { country: 'Moçambique', verified: true, is_active: true, amount_currency: 'MZN', published_by: person.id, published_at: dateAt(-3) }
const scholarship = mockHomeScholarships.map((item, index) => ({
  ...baseOpportunity, id: item.id, slug: item.id, type: 'bolsa', title: item.title, entity_name: item.provider, hero_image_url: item.coverUrl,
  deadline: dateAt(18 + index * 9), location: item.location, language: item.language, degree_level: item.level, program_area: item.field,
  is_remote: item.modality === 'Online', coverage: item.coverage, amount_max: item.maxAmount ? String(item.maxAmount) : undefined,
  description: `A ${item.provider} apoia estudantes que se candidatam a programas de ${item.field}.`,
  requirements: 'Certificado de habilitações\nCarta de motivação', eligibility: 'Candidatos residentes em Moçambique com admissão para o próximo ano lectivo.',
  application_process: 'Reúne o certificado e a carta de motivação\nConfirma as datas da candidatura na página da entidade',
  apply_url: 'https://example.org/', external_url_label: 'Ver instruções da candidatura',
}))
const jobs = mockOpportunityDetails.map((item, index) => ({
  ...baseOpportunity, ...item, apply_url: 'https://example.org/', deadline: dateAt(10 + index * 4),
  employment_type: item.coverage[0], work_mode: item.coverage[1], experience_level: item.coverage[2],
}))
function opportunity(slug, title, type, entity_name, location, area, description, requirements) {
  return {
    ...baseOpportunity, id: slug, slug, title, type, entity_name, location, area, description, requirements,
    is_remote: false, work_mode: 'Híbrido', employment_type: 'Tempo inteiro', experience_level: 'Júnior',
    deadline: dateAt(24), coverage: [], apply_url: 'https://example.org/',
    application_process: 'Envia o CV e indica o cargo ou programa no assunto da candidatura.',
  }
}
const editorialOpportunities = editorialCatalogue.opportunities.map(({ slug, source_published_at, on_hold, cms }) => ({
  ...baseOpportunity,
  ...cms,
  id: slug,
  slug,
  source_published_at,
  is_active: !on_hold && Date.parse(cms.deadline) >= Date.now(),
  is_remote: false,
  coverage: cms.coverage ?? [],
}))

export const opportunities = [
  ...jobs,
  ...scholarship,
  opportunity('analista-de-negocios-junior', 'Analista de Negócios Júnior', 'emprego', 'Ponte Sul Digital', 'Maputo', 'Tecnologia', 'Recolher requisitos e documentar processos de atendimento.', 'Análise de requisitos\nExcel\nDocumentação funcional'),
  opportunity('assistente-de-operacoes', 'Assistente de Operações', 'emprego', 'Norte Logística', 'Nampula', 'Operações', 'Controlar entradas e saídas de mercadoria e actualizar relatórios.', 'Excel\nRecolha de dados\nComunicação em português'),
  opportunity('estagio-em-contabilidade', 'Estágio em Contabilidade', 'estagio', 'Cooperativa Ponte Sul', 'Beira', 'Contabilidade', 'Apoiar o registo de despesas e a reconciliação de extractos.', 'Formação em Contabilidade\nExcel'),
  opportunity('oficina-de-escrita-academica', 'Oficina de Escrita Académica', 'workshop', 'Instituto Maralto', 'Beira', 'Educação', 'Três sessões sobre estrutura de trabalhos, citações e revisão de texto.', 'Estudantes de licenciatura'),
  opportunity('premio-de-investigacao-jovem', 'Prémio Jovem Investigador', 'competicao', 'Fundação Horizonte', 'Maputo', 'Investigação', 'Apresenta um projecto de investigação aplicado a um problema da tua comunidade.', 'Resumo do projecto\nCarta de recomendação'),
  opportunity('escola-de-verao-de-dados', 'Escola de Verão de Dados', 'intercambio', 'Centro Ponte Sul', 'Maputo', 'Tecnologia', 'Oficinas de folhas de cálculo, visualização e recolha de dados durante duas semanas.', 'Conhecimentos básicos de Excel'),
  { ...opportunity('operador-de-atendimento', 'Operador de Atendimento', 'emprego', 'Grupo Casuarina', 'Matola', 'Atendimento', 'Responder a pedidos de clientes.', 'Português'), is_active: false, deadline: dateAt(-7) },
  { ...opportunity('assistente-de-projecto', 'Assistente de Projecto', 'emprego', 'Instituto Maralto', 'Beira', 'Administração', 'Apoiar a coordenação das actividades de campo.', 'Formação média ou superior'), verified: false },
  ...editorialOpportunities,
]

export const articles = mockArticleDetails.map((article, index) => ({
  ...article, type: index === 0 ? 'editorial' : 'guide', status: 'published', author_id: person.id,
  is_featured: index === 0, published_at: dateAt(-3 - index * 3), source_name: 'Equipa Oportunidades',
}))
export const mentors = mockMentors
export const sessions = [
  { id: 'sessao-celina', mentor_id: 'celina-mabote', requester_id: person.id, status: 'pending', message: 'Gostaria de rever o meu portfólio antes de me candidatar a um estágio.' },
  { id: 'sessao-amina', mentor_id: 'amina-omar', requester_id: person.id, status: 'accepted', scheduled_at: `${dateAt(8)}T15:00:00Z`, message: 'Preciso de ajuda para organizar os documentos de uma bolsa de estudo.' },
]
export const reports = [
  { id: 'prazo-anuncio', reporter_id: person.id, entity_type: 'opportunity', entity_id: jobs[0].id, reason: 'A data indicada no anúncio difere da data no formulário de candidatura.', status: 'pending' },
  { id: 'propina-curso', reporter_id: person.id, entity_type: 'course', entity_id: courses[0].id, reason: 'Peço que confirmem as disciplinas do exame no próximo edital.', status: 'reviewed' },
]

export const matches = jobs.filter((item) => item.type === 'emprego').map((item, index) => ({
  id: `match-${item.id}`, score: 92 - index * 11, status: 'new', computed_at: dateAt(-1),
  reason: index === 0 ? 'A vaga pede conhecimentos de folhas de cálculo. O teu perfil indica experiência em Excel.' : 'A experiência em suporte técnico e atendimento consta do teu perfil.',
  item: { kind: 'opportunity', id: item.id, slug: item.slug, title: item.title, organization: item.entity_name, location: item.location, is_remote: item.is_remote, deadline: item.deadline },
}))
