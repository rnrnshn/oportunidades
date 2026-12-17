import type { CampusCoverProps } from '@/features/universities/campus-cover'

export function CampusCover({ campus_image_url, campus_image_alt, campus_image_credit, campus_image_source_url, campus_image_license_url, campus_image_license_label }: CampusCoverProps) {
  if (!campus_image_url) return null

  return (
    <figure>
      <img
        src={campus_image_url}
        alt={campus_image_alt ?? ''}
        width={1440}
        height={480}
        className="aspect-video w-full rounded-xl bg-canvas-soft object-cover sm:aspect-[3/1] sm:max-h-72 sm:object-[center_62%]"
      />
      {campus_image_credit && (
        <figcaption className="flex flex-wrap items-center gap-x-3 text-xs leading-5 text-[#525252] lg:max-w-3/5">
          {campus_image_source_url ? <a href={campus_image_source_url} className="inline-flex min-h-11 items-center underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-current">{campus_image_credit}</a> : <span className="py-2">{campus_image_credit}</span>}
          {campus_image_license_url && <a href={campus_image_license_url} className="inline-flex min-h-11 items-center underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-current">{campus_image_license_label ?? 'Licença'}</a>}
        </figcaption>
      )}
    </figure>
  )
}
