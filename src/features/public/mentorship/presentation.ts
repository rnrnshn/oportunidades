const ratingFormatter = new Intl.NumberFormat('pt-MZ', { minimumFractionDigits: 1, maximumFractionDigits: 1 })

export function formatMentorRating(rating: number) {
  return ratingFormatter.format(rating)
}

export function mentorTopics(expertise: string) {
  return [...new Set(expertise.split(',').map((topic) => topic.trim()).filter(Boolean))]
}
