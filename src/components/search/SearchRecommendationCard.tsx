import { Link } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'

import { JOB_MATCH_DESCRIPTION } from '@/features/public/job-matches/copy'

export function SearchRecommendationCard() {
  return (
    <aside aria-labelledby="search-recommendation-title" className="relative overflow-hidden rounded-2xl bg-[#e6f0ff]">
      <div className="grid min-h-40 gap-4 px-5 py-5 sm:grid-cols-[minmax(0,1fr)_150px] sm:items-center sm:px-6">
        <div className="relative z-10 max-w-xl">
          <h2 id="search-recommendation-title" className="text-xl font-bold text-navy">Oportunidades para ti</h2>
          <p className="mt-2 max-w-lg text-sm leading-5 text-subtle">{JOB_MATCH_DESCRIPTION}</p>
          <Link to="/oportunidades-para-ti" className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#0049af] px-4 py-2 text-sm font-semibold text-white hover:bg-[#003b8f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0049af] transition-colors duration-150 ease-out">
            Encontrar vagas para mim<ArrowRight className="size-4 shrink-0" aria-hidden="true" />
          </Link>
        </div>
        <img src="/search/recommendation-3d.png" alt="" width="512" height="341" className="hidden w-full sm:block" loading="lazy" />
      </div>
    </aside>
  )
}
