import { Card, CardContent, listingSurfaceClass } from '@/components/ui/card'
import type { Mentor } from '../api'
import { MentorCard } from './MentorCard'
import type { ViewMode } from '@/components/layout/ListingLayout'

export function MentorsList({
  mentors,
  viewMode = 'grid',
  emptyDescription = 'De momento não existem mentores disponíveis.',
}: {
  mentors: Mentor[]
  viewMode?: ViewMode
  emptyDescription?: string
}) {
  if (mentors.length === 0) {
    return (
      <Card className={listingSurfaceClass}>
        <CardContent className="p-6">
          <p className="text-lg font-semibold text-navy">
            Nenhum mentor encontrado
          </p>
          <p className="text-sm text-muted">
            {emptyDescription}
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className={viewMode === 'grid' ? 'grid gap-4 sm:grid-cols-2' : 'space-y-4'}>
      {mentors.map((mentor) => (
        <MentorCard key={mentor.id} mentor={mentor} />
      ))}
    </div>
  )
}
