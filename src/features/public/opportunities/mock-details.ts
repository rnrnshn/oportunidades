import type { OpportunityDetail } from './api-detail'

export const mockOpportunityDetails: OpportunityDetail[] = [
  {
    id: 'assistente-de-dados', slug: 'assistente-de-dados', title: 'Assistente de Dados', type: 'emprego',
    entity_name: 'Saúde para Todos', provider_description: 'Organização dedicada a programas de saúde comunitária.',
    description: 'Apoiar a recolha, organização e verificação de dados de programas de saúde em Maputo.',
    requirements: 'Formação média ou superior\nConhecimentos de folhas de cálculo\nAtenção ao detalhe\nBoa comunicação em português',
    deadline: '2026-12-18', apply_url: 'https://example.com/', external_url_label: 'Consultar candidatura', country: 'Moçambique', location: 'Maputo', is_remote: false,
    area: 'Administração e Dados', amount_currency: 'MZN', coverage: ['Tempo inteiro', 'Presencial', 'Júnior'],
    eligibility: 'Jovens em início de carreira\nDisponibilidade para trabalhar em Maputo',
    application_process: 'Preparar o CV atualizado\nConfirmar os requisitos\nEnviar a candidatura pelo canal indicado', verified: true, is_active: true,
  },
  {
    id: 'tecnico-de-suporte', slug: 'tecnico-de-suporte-junior', title: 'Técnico de Suporte Júnior', type: 'emprego',
    entity_name: 'MozTech', provider_description: 'Empresa de serviços informáticos e suporte técnico.',
    description: 'Prestar apoio técnico aos utilizadores e acompanhar a resolução de incidentes de hardware e software.',
    requirements: 'Formação em informática ou área relacionada\nConhecimentos básicos de redes\nCapacidade de explicar soluções de forma simples',
    deadline: '2027-01-08', apply_url: 'https://example.com/', external_url_label: 'Consultar candidatura', country: 'Moçambique', location: 'Matola', is_remote: false,
    area: 'Tecnologia', amount_currency: 'MZN', coverage: ['Tempo inteiro', 'Presencial', 'Júnior'],
    eligibility: 'Recém-graduados e profissionais com até dois anos de experiência',
    application_process: 'Rever o anúncio completo\nPreparar CV e certificados\nSubmeter a candidatura', verified: true, is_active: true,
  },
  {
    id: 'estagio-comunicacao', slug: 'estagio-em-comunicacao', title: 'Estágio em Comunicação', type: 'estagio',
    entity_name: 'Fundação Horizonte', description: 'Apoiar a criação de conteúdos, a cobertura de atividades e a organização dos canais digitais da fundação.',
    requirements: 'Estudante ou recém-graduado em Comunicação\nBoa escrita\nInteresse por projetos sociais', deadline: '2026-12-12',
    apply_url: 'https://example.com/', external_url_label: 'Consultar candidatura', country: 'Moçambique', location: 'Maputo', is_remote: false,
    area: 'Comunicação', amount_currency: 'MZN', coverage: ['Estágio', 'Presencial', 'Sem experiência'], verified: true, is_active: true,
  },
  {
    id: 'estagio-desenvolvimento-web', slug: 'estagio-desenvolvimento-web', title: 'Estágio em Desenvolvimento Web', type: 'estagio',
    entity_name: 'Inova Digital', description: 'Colaborar no desenvolvimento e manutenção de interfaces web com acompanhamento de uma equipa técnica.',
    requirements: 'Conhecimentos básicos de HTML, CSS e JavaScript\nVontade de aprender\nPortfólio ou projetos académicos', deadline: '2027-01-15',
    apply_url: 'https://example.com/', external_url_label: 'Consultar candidatura', country: 'Moçambique', location: 'Remoto', is_remote: true,
    area: 'Tecnologia', amount_currency: 'MZN', coverage: ['Estágio', 'Remoto', 'Sem experiência'], verified: true, is_active: true,
  },
]
