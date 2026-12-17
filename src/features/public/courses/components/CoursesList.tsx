import { ListingEmpty } from '@/components/ui/listing-state'
import type { Course } from '../types'
import { CourseCard } from './CourseCard'

export function CoursesList({ courses, onReset }: { courses: Course[]; onReset?: () => void }) {
  if (courses.length === 0) return <ListingEmpty unavailableTitle={"Sem cursos no catálogo"} onClear={onReset} />

  return (
    <section aria-label="Cursos encontrados" className="space-y-4">
      {courses.map((course) => (
        <CourseCard key={course.id} course={course} />
      ))}
    </section>
  )
}
