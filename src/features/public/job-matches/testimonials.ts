export interface CandidateTestimonial {
  id: string
  quote: string
  author: string
  context?: string
}

// Include only testimonials authorised for publication.
export const PUBLISHED_TESTIMONIALS: readonly CandidateTestimonial[] = []
