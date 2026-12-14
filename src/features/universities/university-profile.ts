import { z } from 'zod'

const sourceSchema = z.object({
  label: z.string(),
  url: z.url({ protocol: /^https?$/ }),
})

export const universityProfileSchema = z.object({
  faculties: z.object({
    groups: z.array(z.object({ title: z.string(), names: z.array(z.string()) })),
    source: sourceSchema,
  }).optional(),
  campuses: z.object({
    places: z.array(z.object({ name: z.string(), location: z.string() })),
    source: sourceSchema,
  }).optional(),
  study: z.object({
    regimes: z.string(),
    exams: z.object({ dates: z.string(), sessions: z.string() }).optional(),
    source: sourceSchema,
  }).optional(),
  serviceHours: z.array(z.object({
    name: z.string(),
    location: z.string().optional(),
    times: z.array(z.object({ days: z.string(), hours: z.string() })),
    source: sourceSchema,
  })).optional(),
  resources: z.array(sourceSchema).optional(),
})

export type UniversityProfile = z.infer<typeof universityProfileSchema>

const PROFILES: Readonly<Record<string, UniversityProfile>> = {
  'universidade-eduardo-mondlane': {
    faculties: {
      groups: [
        {
          title: 'Faculdades',
          names: [
            'Agronomia e Engenharia Florestal', 'Arquitectura e Planeamento Físico',
            'Ciências', 'Direito', 'Economia', 'Educação', 'Engenharia', 'Filosofia',
            'Letras e Ciências Sociais', 'Medicina', 'Veterinária',
          ],
        },
        {
          title: 'Escolas superiores',
          names: [
            'Ciências do Desporto', 'Ciências Marinhas e Costeiras', 'Comunicação e Artes',
            'Desenvolvimento Rural', 'Hotelaria e Turismo de Inhambane', 'Negócios e Empreendedorismo de Chibuto',
          ],
        },
      ],
      source: { label: 'Directório da UEM', url: 'https://uem.mz/faculdades-e-escolas/' },
    },
    campuses: {
      places: [{ name: 'Campus Universitário Principal', location: 'Av. Julius Nyerere, n.º 3453, Maputo' }],
      source: { label: 'Contactos da UEM', url: 'https://uem.mz/contactos-uteis/' },
    },
    study: {
      regimes: 'Diurno e pós-laboral. Há cursos presenciais e à distância.',
      source: { label: 'Regimes e modalidades na UEM', url: 'https://dra.uem.mz/faqs/' },
    },
    serviceHours: [{
      name: 'Levantamento de documentos',
      location: 'Centro Estudantil',
      times: [
        { days: 'Segunda, quarta e sexta', hours: '08h00–15h00' },
        { days: 'Terça e quinta', hours: '08h00–20h00' },
      ],
      source: { label: 'Direcção do Registo Académico', url: 'https://dra.uem.mz/' },
    }],
    resources: [
      { label: 'Edital de graduação 2027', url: 'https://engenharia.uem.mz/wp-content/uploads/2026/10/Edital-de-Admissao-aos-Cursos-de-Graduacao-da-UEM_2027-Homologado.pdf' },
      { label: 'Calendários académicos da UEM', url: 'https://dra.uem.mz/' },
      { label: 'Alojamento e apoio ao estudante', url: 'https://uem.mz/estudantes-actuais/' },
    ],
  },
  'universidade-pedagogica-de-maputo': {
    faculties: {
      groups: [{
        title: 'Faculdades',
        names: [
          'Ciências da Linguagem, Comunicação e Artes', 'Ciências Naturais e Matemática',
          'Ciências Sociais e Filosóficas', 'Ciências da Terra e Ambiente', 'Economia e Gestão',
          'Educação e Psicologia', 'Educação Física e Desportos', 'Engenharias e Tecnologia',
        ],
      }],
      source: { label: 'Directório da UP-Maputo', url: 'https://www.up.ac.mz/ensino-aprendizagem/faculdades' },
    },
    campuses: {
      places: [
        { name: 'Campus de Lhanguene', location: 'Av. do Trabalho, n.º 2482, Chamanculo C, Maputo' },
        { name: 'Reitoria', location: 'Rua João Carlos Raposo Beirão, n.º 135, Maputo' },
      ],
      source: { label: 'Campi e localizações da UP-Maputo', url: 'https://up.ac.mz/universidade/sobre/campi' },
    },
    study: {
      regimes: 'O portal de admissões de 2027 lista cursos em regime laboral, pós-laboral e à distância.',
      source: { label: 'Consultar regimes por curso', url: 'https://candidaturas.up.ac.mz/cursos/up-maputo' },
    },
    serviceHours: [
      {
        name: 'Apoio telefónico aos exames de admissão 2027',
        times: [{ days: 'Segunda a sexta', hours: '09h00–15h30' }],
        source: { label: 'Contactos por província de candidatura', url: 'https://candidaturas.up.ac.mz/perguntas-frequentes' },
      },
      {
        name: 'Bibliotecas da UP-Maputo',
        times: [
          { days: 'Segunda a sexta', hours: '08h00–20h00' },
          { days: 'Sábado', hours: '08h00–14h00' },
        ],
        source: { label: 'Localizações das bibliotecas', url: 'https://up.ac.mz/bibliotecas' },
      },
    ],
    resources: [
      { label: 'Calendário académico da UP-Maputo', url: 'https://up.ac.mz/universidade/sobre/calendario-academico' },
      { label: 'Datas e horários dos exames de admissão 2027', url: 'https://candidaturas.up.ac.mz/calendario' },
      { label: 'Direcção do Registo Académico', url: 'https://up.ac.mz/universidade/servicos-centrais/dra' },
    ],
  },
  'universidade-lurio': {
    faculties: {
      groups: [
        { title: 'Cidade de Nampula', names: ['Ciências de Saúde', 'Arquitectura e Planeamento Físico', 'UniLúrio Business School'] },
        { title: 'Ilha de Moçambique', names: ['Ciências Sociais e Humanas'] },
        { title: 'Pemba, Cabo Delgado', names: ['Engenharia', 'Ciências Naturais'] },
        { title: 'Unango, Niassa', names: ['Ciências Agrárias'] },
      ],
      source: { label: 'Faculdades e localização na UniLúrio', url: 'https://fcs.unilurio.ac.mz/apresentacao-da-fcs/' },
    },
    campuses: {
      places: [
        { name: 'Campus de Marrere', location: 'Cidade de Nampula' },
        { name: 'Campus de Muhipiti', location: 'Ilha de Moçambique, Nampula' },
        { name: 'Campus de Pemba', location: 'Cidade de Pemba, Cabo Delgado' },
        { name: 'Campus de Unango', location: 'Unango, Niassa' },
      ],
      source: { label: 'Guia institucional de cursos e campi', url: 'https://www.unilurio.ac.mz/unilurio/docs/2023/folheto_cursos_2024.pdf' },
    },
    study: {
      regimes: 'O edital de 2027 prevê vagas em período laboral (diurno) e pós-laboral (nocturno), conforme o curso.',
      exams: {
        dates: 'De 19 a 22 de Janeiro de 2027',
        sessions: 'As provas estão distribuídas pelas sessões das 08h00–10h00 e das 14h00–16h00. Consulta no edital a sessão da tua disciplina.',
      },
      source: { label: 'Consultar regimes e horários dos exames de 2027', url: 'https://www.unilurio.ac.mz/unilurio/pt/noticias/1131-edital-exames-de-admissao-unilurio-2027' },
    },
    resources: [
      { label: 'Edital de exames de admissão 2027', url: 'https://www.unilurio.ac.mz/unilurio/pt/noticias/1131-edital-exames-de-admissao-unilurio-2027' },
      { label: 'Portal do Estudante', url: 'https://www.unilurio.ac.mz/unilurio/index.php/pt/33-portal-de-estudantes/48-portal-do-estudante' },
    ],
  },
}

export function getUniversityProfile(slug: string): UniversityProfile | undefined {
  return Object.hasOwn(PROFILES, slug) ? PROFILES[slug] : undefined
}
