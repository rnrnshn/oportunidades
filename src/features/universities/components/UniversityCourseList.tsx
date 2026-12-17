import { formatAnnualFee } from '@/features/public/courses/api'
import { CourseCard } from '@/features/public/courses/components/CourseCard'

const capitalize = (value: string) => (value ? value.charAt(0).toUpperCase() + value.slice(1) : value)

interface UniversityCourse {
  id: string
  slug?: string
  name: string
  area: string
  level: string
  regime: string
  duration_years?: number
  annual_fee?: string
}

export function UniversityCourseList({ courses, universityName, logo }: { courses: UniversityCourse[]; universityName: string; logo?: string }) {
  if (!courses.length) return <p className="text-sm text-[#525252]">Cursos por confirmar.</p>

  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {courses.map((course) => (
        <li key={course.id}>
          <CourseCard course={{
            name: course.name,
            area: course.area,
            slug: course.slug,
            level: capitalize(course.level),
            regime: capitalize(course.regime),
            durationYears: course.duration_years,
            annualFee: formatAnnualFee(course.annual_fee),
            universityName,
            universityLogoUrl: logo,
          }} />
        </li>
      ))}
    </ul>
  )
}
