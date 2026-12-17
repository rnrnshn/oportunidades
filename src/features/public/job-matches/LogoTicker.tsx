import type { ReactNode } from 'react'

const LOGO_ROW = 'flex min-w-[100cqw] shrink-0 items-center justify-around gap-x-6 gap-y-2 px-2 py-2 sm:gap-x-8'

export function LogoTicker({ children }: { children: ReactNode }) {
  return (
    <div className="@container group/ticker overflow-hidden motion-safe:[mask-image:linear-gradient(to_right,transparent,#000_8%,#000_92%,transparent)]">
      <div className="flex w-max motion-safe:animate-[job-logo-scroll-right_48s_linear_infinite] motion-reduce:w-full group-hover/ticker:[animation-play-state:paused]">
        <ul className={`${LOGO_ROW} motion-reduce:w-full motion-reduce:flex-wrap`}>
          {children}
        </ul>
        <ul aria-hidden="true" className={`${LOGO_ROW} motion-reduce:hidden`}>
          {children}
        </ul>
      </div>
    </div>
  )
}
