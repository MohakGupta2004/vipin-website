"use client"

import { useEffect, useId, useRef, useState } from "react"
import { ChevronDown } from "lucide-react"

import { classSchedule, type Cohort } from "@/lib/data/batches"
import { cn } from "@/lib/utils"

/**
 * "View Class Schedule" toggle and the week-by-week table it opens. `children` are the actions that
 * share the toggle's line. `linkable` lets /upcoming-batches#schedule-<id> open it.
 */
export function ScheduleDisclosure({
  cohort,
  children,
  linkable,
  className,
}: {
  cohort: Cohort
  children?: React.ReactNode
  linkable?: boolean
  className?: string
}) {
  const [open, setOpen] = useState(false)
  const panelId = useId()
  const ref = useRef<HTMLDivElement>(null)
  const schedule = classSchedule(cohort)
  const anchor = `schedule-${cohort.id}`

  useEffect(() => {
    if (!linkable || window.location.hash !== `#${anchor}`) return
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the hash is only known in the browser
    setOpen(true)
    ref.current?.scrollIntoView({ block: "center" })
  }, [linkable, anchor])

  if (!schedule) return children ? <div className={className}>{children}</div> : null

  return (
    <div ref={ref} id={linkable ? anchor : undefined} className="scroll-mt-28">
      <div className={className}>
        {children}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls={panelId}
          className="inline-flex min-h-11 items-center gap-2 rounded-md text-[0.9375rem] font-semibold text-link outline-hidden hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring max-sm:justify-center"
        >
          {open ? "Hide Class Schedule" : "View Class Schedule"}
          <ChevronDown aria-hidden="true" className={cn("size-4", open && "rotate-180")} />
        </button>
      </div>

      <div id={panelId} hidden={!open} className="mt-3 overflow-x-auto rounded-xl border border-black/[0.08] bg-[#fbfbfd]">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-3 py-2.5">
          <p className="font-semibold text-heading">Class schedule</p>
          <p className="text-xs text-muted-foreground">
            {[cohort.scheduleNote, schedule.time].filter(Boolean).join(" · ")}
          </p>
        </div>
        <table className="w-full border-collapse text-left text-[0.8125rem] tabular-nums">
          <caption className="sr-only">{cohort.title} class dates</caption>
          <thead>
            <tr className="bg-surface-2 text-heading">
              <th scope="col" className="px-3 py-2 font-semibold">Week</th>
              {schedule.days.map((d) => (
                <th key={d} scope="col" className="px-3 py-2 font-semibold">{d}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {schedule.weeks.map((week, i) => (
              <tr key={i} className="border-t border-black/[0.06]">
                <th scope="row" className="px-3 py-2 font-normal whitespace-nowrap text-muted-foreground">
                  Week {i + 1}
                </th>
                {week.map((s) => (
                  <td key={s.number} className="px-3 py-2 text-heading">
                    <span className="whitespace-nowrap">{s.date}</span>
                    <span className="max-sm:hidden"> · </span>
                    <span className="whitespace-nowrap max-sm:block max-sm:text-muted-foreground">Session {s.number}</span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
