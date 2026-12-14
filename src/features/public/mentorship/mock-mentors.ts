import type { Mentor } from './api'

export const mockMentors: Mentor[] = [
  {
    id: 'celina-mabote', avatar_url: '/mentoria/perfis/celina-mabote.jpg', name: 'Celina Mabote', headline: 'Product Designer na MozTech',
    bio: 'Ajuda estudantes e profissionais em início de carreira a construir portfólios, preparar entrevistas e entrar na área de produto digital.\n\nNuma sessão, podes rever um caso do teu portfólio ou praticar a apresentação de um projecto. A ideia é saíres com mudanças concretas para experimentar.',
    expertise: 'Design de produto, Portfólio, Início de carreira', availability: 'Disponível esta semana',
    availability_slots: ['Terça, 18:00', 'Quinta, 17:30', 'Sábado, 10:00'], formats: ['Google Meet', 'WhatsApp'], rating: 4.9, sessions_count: 28,
    reviews: [{ id: 'r1', author: 'Marta C.', rating: 5, comment: 'Saí da sessão com passos concretos para melhorar o meu portfólio.' }, { id: 'r2', author: 'Edson M.', rating: 5, comment: 'Muito clara e prática. Ajudou-me a preparar a primeira entrevista.' }],
  },
  {
    id: 'julio-mucavele', avatar_url: '/mentoria/perfis/julio-mucavele.jpg', name: 'Júlio Mucavele', headline: 'Engenheiro de Software',
    bio: 'Orienta jovens que querem começar em tecnologia, escolher uma área e preparar-se para estágios e primeiras oportunidades.\n\nA sessão pode servir para organizar um plano de estudo, conversar sobre um projecto de código ou preparar uma candidatura a estágio.',
    expertise: 'Tecnologia, Programação, Estágios, Início de carreira, Candidaturas', availability: 'Próxima vaga na quarta-feira',
    availability_slots: ['Quarta, 19:00', 'Sexta, 18:00'], formats: ['Google Meet', 'Mensagens'], rating: 4.8, sessions_count: 19,
    reviews: [{ id: 'r3', author: 'Paulo J.', rating: 5, comment: 'Explicou um caminho simples para começar a estudar programação.' }],
  },
  {
    id: 'amina-omar', avatar_url: '/mentoria/perfis/amina-omar.jpg', name: 'Amina Omar', headline: 'Especialista em Bolsas e Educação',
    bio: 'Apoia estudantes na procura de bolsas, organização de documentos e preparação de candidaturas académicas.\n\nPodes trazer um edital, uma lista de documentos ou o rascunho de uma candidatura para reverem em conjunto.',
    expertise: 'Bolsas de estudo, Candidaturas, Estudos no estrangeiro', availability: 'Disponível no sábado',
    availability_slots: ['Sábado, 09:00', 'Sábado, 11:00'], formats: ['WhatsApp', 'Google Meet'], rating: 5, sessions_count: 34,
    reviews: [{ id: 'r4', author: 'Sara L.', rating: 5, comment: 'Revi a minha candidatura e percebi exatamente o que faltava.' }],
  },
  {
    id: 'tomás-matola', avatar_url: '/mentoria/perfis/tomas-matola.jpg', name: 'Tomás Matola', headline: 'Gestor de Marketing',
    bio: 'Partilha experiência sobre marketing, comunicação, primeiros empregos e desenvolvimento profissional.\n\nPodes conversar sobre como apresentar um projecto de marketing, preparar uma entrevista ou escolher o próximo passo na carreira.',
    expertise: 'Marketing, Comunicação, Crescimento profissional, Início de carreira', availability: 'Disponível na próxima semana',
    availability_slots: ['Segunda, 18:30', 'Quinta, 18:30'], formats: ['Google Meet', 'WhatsApp'], rating: 4.7, sessions_count: 15,
    reviews: [{ id: 'r5', author: 'Ana F.', rating: 5, comment: 'A conversa ajudou-me a definir o foco para os próximos meses.' }],
  },
]
