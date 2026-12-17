export type Opportunity = {
  id: string
  slug: string
  title: string
  type: string
  entityName: string
  providerLogoUrl?: string
  deadline: string | undefined
  country: string
  location: string | undefined
  isRemote: boolean
  area: string | undefined
  degreeLevel: string | undefined
  workMode?: string
  contractType?: string
  experienceLevel?: string
  publishedAt?: string
}
