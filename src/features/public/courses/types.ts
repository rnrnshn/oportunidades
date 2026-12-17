export type Course = {
  id: string
  slug: string
  universityId: string
  universitySlug?: string
  universityName: string
  universityLogoUrl?: string
  location?: string
  name: string
  area: string
  level: string
  regime: string
  durationYears?: number
  annualFee?: string
  deadline?: string
}

export type CourseDetail = Course & {
  entryRequirements?: string
  description?: string
  sourceUrl?: string
  campus?: import('@/features/universities/campus-cover').CampusCoverProps
}
