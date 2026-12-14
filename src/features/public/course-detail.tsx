import { useQuery } from '@tanstack/react-query'
import { Link, useLoaderData } from '@tanstack/react-router'
import { ArrowRight, ArrowUpRight, BookOpen, CircleDollarSign, Clock3, GraduationCap, Laptop } from 'lucide-react'

import SiteFooter from '@/components/SiteFooter'
import { OpportunityDetailLayout } from '@/components/layout/OpportunityDetailLayout'
import { Button } from '@/components/ui/button'
import { DetailBulletList, DetailSection } from '@/components/ui/detail-content'
import { CourseCard } from '@/features/public/courses/components/CourseCard'
import { getCourses } from '@/features/public/courses/api'
import { CompanyLogo } from '@/features/public/opportunities/components/CompanyLogo'
import { OpportunitySummaryCard, RelatedCatalogue } from '@/features/public/shared/OpportunityDetailContent'
import { ReportInformationDialog } from '@/features/public/shared/ReportInformationDialog'
import { CampusCover } from '@/features/universities/components/CampusCover'
import { parseDate } from '@/lib/utils'

export function CourseDetailPage() {
  const course = useLoaderData({ from: '/cursos/$slug' })
  const { data: courses = [] } = useQuery({ queryKey: ['courses', 'list'], queryFn: getCourses })
  const alternatives = courses.filter((item) => item.slug !== course.slug)
  const similar = [
    ...alternatives.filter((item) => item.area === course.area),
    ...alternatives.filter((item) => item.universityId === course.universityId && item.area !== course.area),
  ].slice(0, 2)
  const deadline = course.deadline && parseDate(course.deadline).toLocaleDateString('pt-MZ', { day: 'numeric', month: 'long', year: 'numeric' })
  const facts = [
    { icon: <GraduationCap />, label: 'Nível', value: course.level },
    { icon: <Clock3 />, label: 'Duração', value: course.durationYears ? `${course.durationYears} ${course.durationYears === 1 ? 'ano' : 'anos'}` : undefined },
    { icon: <Laptop />, label: 'Modalidade', value: course.regime === 'Online' ? 'À distância' : course.regime },
    { icon: <BookOpen />, label: 'Área de estudo', value: course.area },
    { icon: <CircleDollarSign />, label: 'Propina anual', value: course.annualFee },
  ].filter((fact): fact is typeof fact & { value: string } => Boolean(fact.value))

  return (
    <>
      <OpportunityDetailLayout
        backLink={<Link to="/cursos">Voltar aos cursos</Link>}
        title={course.name}
        organisation={course.universityName}
        organisationLogo={<CompanyLogo name={course.universityName} src={course.universityLogoUrl} />}
        cover={course.campus?.campus_image_url && <CampusCover {...course.campus} />}
        actions={course.sourceUrl ? (
          <Button asChild className="focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue">
            <a href={course.sourceUrl} target="_blank" rel="noreferrer">Consultar fonte oficial <ArrowUpRight aria-hidden="true" /><span className="sr-only"> (abre noutro separador)</span></a>
          </Button>
        ) : course.universitySlug ? (
          <Button asChild className="focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"><Link to="/universities/$slug" params={{ slug: course.universitySlug }}>Ver universidade <ArrowRight aria-hidden="true" /></Link></Button>
        ) : null}
        summary={course.description}
        summaryTitle="Sobre o curso"
        campusLayout
        overview={(
          <OpportunitySummaryCard title="Resumo do curso" facts={facts} location={course.location ?? ''} deadline={deadline || undefined}>
            <ReportInformationDialog entityName={course.name} entityType="este curso" reportEntity={{ type: 'course', id: course.id }} />
          </OpportunitySummaryCard>
        )}
      >
        <div className="space-y-8">
          <DetailSection title="Requisitos de entrada">
            {course.entryRequirements ? <DetailBulletList value={course.entryRequirements} /> : <p>Requisitos por confirmar junto da universidade.</p>}
          </DetailSection>
          <DetailSection title="Universidade">
            <p className="font-semibold text-navy">{course.universityName}</p>
            {course.universitySlug && <Link to="/universities/$slug" params={{ slug: course.universitySlug }} className="inline-flex min-h-11 items-center gap-2 font-medium text-brand-blue hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue">Ver universidade <ArrowRight className="size-4" aria-hidden="true" /></Link>}
          </DetailSection>
        </div>
      </OpportunityDetailLayout>
      {similar.length > 0 && (
        <RelatedCatalogue title="Cursos semelhantes" allLink={<Link to="/cursos">Ver todos os cursos</Link>}>
          {similar.map((item) => <CourseCard key={item.id} course={item} />)}
        </RelatedCatalogue>
      )}
      <SiteFooter />
    </>
  )
}
