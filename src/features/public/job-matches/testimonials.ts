export interface CandidateTestimonial {
  id: string
  quote: string
  author: string
  context?: string
}

// Include only testimonials authorised for publication.
export const PUBLISHED_TESTIMONIALS: readonly CandidateTestimonial[] = []

export const LOCAL_TESTIMONIALS: readonly CandidateTestimonial[] = [
  { id: 'leonor', author: 'Leonor A.', context: 'Estudante de Informática', quote: 'Encontrei uma vaga de suporte técnico. A descrição dizia que aceitavam quem ainda estava a terminar o curso.' },
  { id: 'mateus', author: 'Mateus L.', context: 'Assistente de operações', quote: 'O motivo da recomendação ajudou-me a explicar no email o trabalho que já faço com relatórios.' },
  { id: 'sara', author: 'Sara M.', context: 'Recém-graduada', quote: 'Pude comparar os prazos e guardar as duas vagas para preparar as candidaturas com calma.' },
]
