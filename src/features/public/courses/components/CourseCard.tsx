import { BookOpen, CalendarDays, GraduationCap } from 'lucide-react'

import { CatalogueCard } from '@/features/public/shared/CatalogueCard'
import type { Course } from '@/features/public/courses/types'

type CourseCardData = Pick<Course, 'name' | 'level' | 'regime' | 'universityName'> & Partial<Pick<Course, 'slug' | 'area' | 'universityLogoUrl' | 'location' | 'durationYears' | 'annualFee' | 'deadline'>>

export function CourseCard({ course }: { course: CourseCardData }) {
  return (
    <CatalogueCard
      to="/cursos/$slug"
      slug={course.slug}
      title={course.name}
      provider={course.universityName}
      providerLogoUrl={course.universityLogoUrl}
      location={course.location}
      deadline={course.deadline}
      detailLabel="Ver detalhes do curso"
      footerNote={course.annualFee ? `${course.annualFee}/ano` : undefined}
      metadata={(
        <>
          {course.area && <span className="inline-flex min-w-0 items-start gap-1"><BookOpen className="mt-0.5 size-4 shrink-0" aria-hidden="true" /><span className="wrap-anywhere">{course.area}</span></span>}
          <span className="inline-flex items-center gap-1"><GraduationCap className="size-4" aria-hidden="true" />{course.level}</span>
          <span className="inline-flex items-center gap-1"><CalendarDays className="size-4" aria-hidden="true" />{course.regime === 'Online' ? 'À distância' : course.regime}{course.durationYears ? ` · ${course.durationYears} ${course.durationYears === 1 ? 'ano' : 'anos'}` : ''}</span>
        </>
      )}
    />
  )
}
