import { z } from 'zod'

const sourceUrl = z.url({ protocol: /^https?$/ }).optional()

export const campusCoverFields = {
  campus_image_url: z.string().optional(),
  campus_image_alt: z.string().optional(),
  campus_image_credit: z.string().optional(),
  campus_image_source_url: sourceUrl,
  campus_image_license_url: sourceUrl,
  campus_image_license_label: z.string().optional(),
}

export const campusCoverSchema = z.object(campusCoverFields)
export type CampusCoverProps = z.infer<typeof campusCoverSchema>
