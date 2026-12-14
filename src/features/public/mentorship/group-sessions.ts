export const GROUP_SESSIONS = [
  { id: 'ingles-marketing', title: 'Inglês para Marketing', topic: 'Marketing e comunicação', level: 'Intermédio', schedule: 'Sábados, 10:00', places: '8 lugares' },
  { id: 'ingles-tecnologia', title: 'Inglês para Tecnologia', topic: 'Produto e programação', level: 'Básico–intermédio', schedule: 'Quartas, 18:00', places: '10 lugares' },
  { id: 'ingles-entrevistas', title: 'Inglês para Entrevistas', topic: 'Carreira e recrutamento', level: 'Intermédio', schedule: 'Sextas, 17:30', places: '6 lugares' },
] as const

export type GroupSession = (typeof GROUP_SESSIONS)[number]
