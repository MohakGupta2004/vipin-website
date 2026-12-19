import Link from "next/link"
import { ArrowUpRight, Check } from "lucide-react"

import { ctaButton } from "@/components/forms/styles"
import { Breadcrumbs } from "@/components/layout/breadcrumbs"
import { JsonLd, courseLd } from "@/components/seo/json-ld"
import { ArrowLink } from "@/components/ui/arrow-link"
import { buttonVariants } from "@/components/ui/button"
import {
  cohortTimingLabel,
  fillClasses,
  contactHref,
  courseCohort,
  isRegistrationOpen,
  registrationStatus,
  type Cohort,
  type EnquiryIntent,
} from "@/lib/data/batches"
import { getCohorts } from "@/lib/data/batches-source"
import {
  coachingPages,
  llqpCoverage,
  llqpProviderLinks,
  llqpProviders,
  type CoachingPageContent,
  type LinkItem,
} from "@/lib/data/coaching"
import { getCourse, type Course } from "@/lib/data/courses"
import { siteConfig } from "@/lib/site-config"
import { cn } from "@/lib/utils"

import { CourseCard, CourseGrid } from "./course-card"
import { ExternalLinkText, FactsTable, type FactRow } from "./facts-table"
import { FaqList } from "./faq-list"
import { areaLabel, courseH1, eyebrow, formatCad, formatDate } from "./format"
import { MobileCourseBar } from "./mobile-course-bar"
import { VipinPhoto } from "./vipin-photo"

const primary = cn(buttonVariants(), ctaButton, "justify-center gap-1.5 px-8")

/** Everything the page says about the next batch, read from the one batch record. */
function batchFacts(c: Cohort | undefined, page: CoachingPageContent) {
  const open = c !== undefined && isRegistrationOpen(c)
  const start = c?.start ? formatDate(c.start) : null
  // Without a date the card says so, whatever the registration status.
  const status = c?.start ? registrationStatus(c) : "Schedule coming soon"
  return {
    open,
    start,
    next: start ?? c?.dayLabel ?? "To be announced",
    timing: c ? cohortTimingLabel(c) : "To be announced",
    status,
    fee: c?.tuition ? formatCad(c.tuition) : "Ask Vipin",
    sessions: c?.numberOfSessions ?? page.sessions,
    hours: c ? c.numberOfSessions * c.sessionHours : page.hours,
    sessionHours: c?.sessionHours ?? 2,
    schedule: c?.showSchedule && start ? `/upcoming-batches#schedule-${c.id}` : null,
  }
}

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="scroll-mt-28">
      <h2 id={`${id}-h`}>{title}</h2>
      <div className="mt-6 sm:mt-8">{children}</div>
    </section>
  )
}

function ExternalLinks({ items }: { items: LinkItem[] }) {
  return (
    <span className="flex flex-wrap gap-x-8 gap-y-2">
      {items.map((l) => (
        <ExternalLinkText key={l.href} href={l.href}>
          {l.label}
        </ExternalLinkText>
      ))}
    </span>
  )
}

function Ticks({ items }: { items: string[] }) {
  return (
    <ul className="divide-y divide-black/[0.08] border-y border-black/[0.08]">
      {items.map((item) => (
        <li key={item} className="flex gap-3 py-4 text-[17px] text-heading/90">
          <Check className="mt-1 size-4 shrink-0 text-link" aria-hidden="true" />
          {item}
        </li>
      ))}
    </ul>
  )
}

function Numbered({ items }: { items: string[] }) {
  return (
    <ol className="grid gap-x-10 border-t border-black/[0.08] sm:grid-cols-2">
      {items.map((t, i) => (
        <li key={t} className="flex gap-4 border-b border-black/[0.08] py-4 text-[17px] text-heading/85 max-sm:text-base">
          <span className="w-6 shrink-0 font-semibold text-heading/50 tabular-nums">{i + 1}</span>
          <span>{t}</span>
        </li>
      ))}
    </ol>
  )
}

/** Course page for a course with a live group batch. Data: courses.ts, coaching.ts, batches.ts. */
export async function CoachingPage({ course: c, page }: { course: Course; page: CoachingPageContent }) {
  const isLlqp = c.slug === "llqp"
  const cohorts = await getCohorts()
  const cohort = courseCohort(cohorts, c.slug)
  const batch = batchFacts(cohort, page)
  const faqs = c.faqs.map((f) => ({ ...f, answer: fillClasses(f.answer, batch.sessions, batch.sessionHours) }))
  const href = (intent: EnquiryIntent) => contactHref(c.slug, cohort, intent)

  const main = batch.open
    ? { label: "Register Now", href: href("register") }
    : { label: "Join Interest List", href: href("interest") }
  const talk = { label: "Talk to Vipin", href: href("enquiry") }

  const cardRows = [
    { label: "Next batch", value: batch.next },
    { label: "Class days and time", value: batch.timing },
    { label: "Coaching fee", value: batch.fee },
  ]

  const coachingRows: FactRow[] = [
    { label: "Format", value: "Live online group coaching" },
    { label: "Instructor", value: siteConfig.instructor.name },
    { label: "Next batch", value: batch.next },
    { label: "Class days & time", value: batch.timing },
    {
      label: "Duration",
      value: `${batch.sessions} sessions · ${batch.sessionHours} hours each · ${batch.hours} hours total`,
    },
    { label: "Coaching fee", value: batch.fee },
    page.officialRegistration,
  ]

  const related = page.related.map((slug) => getCourse(slug)).filter((r): r is Course => r !== undefined)

  return (
    <div className="pb-24 lg:pb-0">
      <JsonLd
        data={courseLd({
          slug: c.slug,
          path: c.route,
          name: `${c.name} (${c.code}) coaching`,
          description: c.summary,
          cohorts: cohort?.start ? [{ startDate: cohort.start }] : [],
        })}
      />

      <Breadcrumbs
        items={[
          { name: areaLabel(c.area), href: `/${c.area}` },
          { name: courseH1(c), href: c.route },
        ]}
      />

      <div className="container-site grid gap-x-8 gap-y-12 pt-6 pb-16 sm:gap-y-14 sm:pt-8 lg:grid-cols-12 lg:pt-14 lg:pb-24 xl:gap-x-16">
        <header className="lg:col-span-8">
          <p className="vg-rise text-eyebrow">{eyebrow(c)}</p>
          <h1 className="vg-rise mt-3" style={{ animationDelay: "50ms" }}>{courseH1(c)}</h1>
          <p className="vg-rise mt-3 text-xl tracking-[-0.01em] text-heading/70 max-sm:text-lg" style={{ animationDelay: "100ms" }}>
            {page.subtitle}
          </p>
          <p className="vg-rise text-lead text-pretty mt-8 max-w-[58ch] max-sm:mt-5" style={{ animationDelay: "150ms" }}>
            {c.summary}
          </p>
          <p className="mt-5 max-w-[68ch] text-[17px]">
            <strong className="font-semibold text-heading">{page.notice.strong}</strong>
            {page.notice.rest ? ` ${page.notice.rest}` : null}
          </p>
          <p className="mt-5 text-[15px] font-medium text-heading">
            Live group classes · Online · {siteConfig.instructor.name}
          </p>
          {isLlqp ? (
            <p className="mt-3 flex items-center gap-3 text-sm text-muted-foreground">
              <VipinPhoto size={32} round />
              <span>
                Updated <time dateTime={c.lastReviewed}>{formatDate(c.lastReviewed)}</time> by{" "}
                {siteConfig.instructor.name}
              </span>
            </p>
          ) : null}
        </header>

        {/* Batch card (inline on mobile, sticky on desktop) */}
        <aside
          aria-label="Next batch and registration"
          className="vg-rise lg:sticky lg:top-28 lg:col-span-4 lg:col-start-9 lg:row-span-2 lg:row-start-1 lg:self-start"
        >
          <div
            id="price-box"
            className="rounded-panel bg-white p-6 text-foreground shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_30px_60px_-40px_rgb(16_42_66/0.45)] sm:rounded-section sm:p-8"
          >
            <p
              className={cn(
                "inline-flex rounded-full px-3 py-1 text-xs font-semibold",
                batch.open ? "bg-success-bg text-success" : "bg-warning-bg text-warning",
              )}
            >
              {batch.status}
            </p>
            <h2 className="mt-4 text-[1.375rem] leading-snug tracking-[-0.025em]">{c.code} – Group Coaching</h2>
            <p className="mt-2 font-heading text-[1.375rem] font-semibold tracking-[-0.02em] text-heading">
              {batch.sessions} sessions · {batch.hours} hours
            </p>
            <dl className="mt-5 divide-y divide-black/[0.06] border-y border-black/[0.06] text-sm">
              {cardRows.map((r) => (
                <div key={r.label} className="py-3">
                  <dt className="text-muted-foreground">{r.label}</dt>
                  <dd className="mt-0.5 font-semibold text-heading tabular-nums">{r.value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-6 flex flex-col items-center text-center">
              <Link href={main.href} className={cn(primary, "w-full")}>
                {main.label}
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
              <ArrowLink href={talk.href} className="mt-2">{talk.label}</ArrowLink>
              {batch.schedule ? (
                <ArrowLink href={batch.schedule} className="text-sm">View Class Schedule</ArrowLink>
              ) : null}
            </div>
          </div>
        </aside>

        <div className="space-y-16 sm:space-y-20 lg:col-span-8">
          <Section id="who-for" title={`Who is this ${c.code} coaching for?`}>
            <ul className="max-w-[68ch] space-y-4">
              {c.whoFor.map((w) => (
                <li key={w} className="flex gap-3 text-[17px] leading-relaxed text-heading/85 max-sm:text-base">
                  <Check className="mt-1.5 size-4 shrink-0 text-link" aria-hidden="true" />
                  <span>{w}</span>
                </li>
              ))}
            </ul>
          </Section>

          {isLlqp ? (
            <>
              <Section id="providers" title="Approved LLQP course providers">
                <p className="mb-3 text-[15px] text-muted-foreground">
                  Examples listed by the BC and Ontario insurance regulators:
                </p>
                <Numbered items={llqpProviders} />
                <p className="mt-4 text-sm text-muted-foreground">
                  Provider approval can vary by province or territory. Confirm with your local insurance regulator
                  before enrolling.
                </p>
                <p className="mt-5 text-[15px]">
                  <ExternalLinks items={llqpProviderLinks} />
                </p>
              </Section>

              <Section id="modules" title="Which LLQP modules does my live preparation cover?">
                <h3>Common Law curriculum · all four modules</h3>
                <p className="mt-2 max-w-[68ch] text-[15px] text-muted-foreground">
                  Live explanation, worked examples and exam-style practice across the four Harmonized LLQP modules.
                </p>
                <table className="mt-6 w-full border-collapse text-[15px] max-sm:text-sm">
                  <caption className="sr-only">LLQP modules covered by live coaching</caption>
                  <thead>
                    <tr className="bg-[#f5f5f7] text-left">
                      <th scope="col" className="px-3 py-3 font-semibold">Module</th>
                      <th scope="col" className="hidden px-3 py-3 font-semibold sm:table-cell">What it covers</th>
                      <th scope="col" className="px-3 py-3 font-semibold">Live coaching</th>
                    </tr>
                  </thead>
                  <tbody>
                    {llqpCoverage.map((m) => (
                      <tr key={m.module} className="border-b border-black/[0.08]">
                        <th scope="row" className="px-3 py-3 text-left align-top font-medium">{m.module}</th>
                        <td className="hidden px-3 py-3 align-top text-muted-foreground sm:table-cell">{m.covers}</td>
                        <td className="px-3 py-3 align-top font-semibold text-success">Covered</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <ArrowLink href="/licensing-pathways" className="mt-4">See the licensing steps</ArrowLink>
              </Section>
            </>
          ) : (
            <Section id="learn" title={`What does the ${c.code} cover?`}>
              <Numbered items={c.topics} />
              {page.syllabusLink ? (
                <p className="mt-5 text-[15px]">
                  <ExternalLinks items={[page.syllabusLink]} />
                </p>
              ) : null}
            </Section>
          )}

          <Section id="career" title={`Where does the ${c.code} apply?`}>
            <p className="max-w-[68ch] text-[17px]">{c.careerUse}</p>
            {isLlqp ? (
              <>
                <p className="mt-3 max-w-[68ch] text-sm text-muted-foreground">
                  An examination is one part of a professional pathway. Registration, experience, education and
                  employer requirements may also apply.
                </p>
                <ArrowLink href="/licensing-pathways" className="mt-2">
                  Explore career &amp; designation pathways
                </ArrowLink>
              </>
            ) : null}
          </Section>

          <Section id="exam" title={`How does the ${c.code} exam work?`}>
            <p className="mb-4 max-w-[68ch] text-sm text-muted-foreground">
              {isLlqp
                ? "Official exam registration and administration are handled by the provincial or territorial regulator or its designated administrator. Confirm local requirements before booking."
                : "Official exam details. Check the provider’s current requirements before booking."}
            </p>
            <FactsTable
              caption={`Official ${c.code} exam details`}
              rows={[
                ...page.examRows,
                { label: "Official information", value: <ExternalLinks items={page.officialLinks} /> },
              ]}
            />
          </Section>

          <Section id="coaching" title={`How does my ${c.code} coaching work?`}>
            <FactsTable caption={`${c.code} coaching details`} rows={coachingRows} />
            <h3 className="mt-10 mb-4 text-[1.375rem]">What’s included</h3>
            <Ticks items={[`${batch.sessions} live online classes with ${siteConfig.instructor.name}`, ...page.included]} />
          </Section>

          <Section id="schedule" title={`When is the next ${c.code} class?`}>
            <h3>{cohort?.title ?? `Next ${c.code} batch`}</h3>
            <p className="mt-2 text-[15px] text-muted-foreground">
              {batch.next} · {batch.status}
            </p>
            <div className="mt-5 rounded-panel bg-[#f5f5f7] p-6">
              <dl className="grid gap-4 sm:grid-cols-2">
                <div>
                  <dt className="text-xs text-muted-foreground">{batch.start ? "Start date" : "Next batch"}</dt>
                  <dd className="mt-1 font-semibold text-heading">{batch.next}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Sessions</dt>
                  <dd className="mt-1 font-semibold text-heading">
                    {batch.sessions} live sessions · {batch.hours} hours
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-xs text-muted-foreground">Class days and time</dt>
                  <dd className="mt-1 font-semibold text-heading">{batch.timing}</dd>
                </div>
              </dl>
              {batch.schedule ? (
                <ArrowLink href={batch.schedule} className="mt-2">View Class Schedule</ArrowLink>
              ) : null}
              <div className="mt-4 flex flex-col gap-x-6 gap-y-1 sm:flex-row sm:items-center">
                <Link href={main.href} className={cn(primary, "max-sm:w-full")}>
                  {main.label}
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </Link>
                <ArrowLink href={talk.href} className="max-sm:justify-center">{talk.label}</ArrowLink>
              </div>
              {batch.open ? (
                <p className="mt-3 text-xs text-muted-foreground">
                  Registration request followed by confirmation from Vipin.
                </p>
              ) : null}
            </div>
          </Section>

          <Section id="instructor" title="Who leads the coaching?">
            <div className="flex max-w-[68ch] flex-col gap-5 sm:flex-row">
              <VipinPhoto size={120} />
              <div>
                <p className="font-heading text-xl font-semibold tracking-[-0.02em] text-heading">
                  {siteConfig.instructor.name}
                </p>
                <p className="text-sm text-muted-foreground">{siteConfig.instructor.role}</p>
                <p className="mt-3 text-[17px]">{page.instructorBio}</p>
                <ArrowLink href="/about" className="mt-1">About Vipin</ArrowLink>
              </div>
            </div>
          </Section>

          <Section id="faq" title={`Common questions about the ${c.code}`}>
            <FaqList items={faqs} />
          </Section>

          <section aria-labelledby="next-h" className="scroll-mt-28">
            <h2 id="next-h">{isLlqp ? "Taking IFC next?" : "Explore other exam preparation courses"}</h2>
            <p className="mt-3 max-w-[68ch] text-[17px] text-muted-foreground">
              {isLlqp
                ? "Explore another upcoming financial services exam preparation course."
                : "Find a course and view the next available batch."}
            </p>
            <CourseGrid className="mt-6 sm:grid-cols-2 lg:grid-cols-2">
              {related.map((r) =>
                isLlqp ? (
                  <CourseCard key={r.slug} course={r} next={batchFacts(courseCohort(cohorts, r.slug), coachingPages[r.slug]).next} fee="See course details" />
                ) : (
                  <RelatedCard key={r.slug} course={r} cohort={courseCohort(cohorts, r.slug)} />
                ),
              )}
            </CourseGrid>
          </section>

          <aside className="rounded-panel bg-[#f5f5f7] p-6 text-[15px] text-heading/85">
            Studying through your employer?{" "}
            <ArrowLink href="/for-firms" className="text-[15px]">
              {isLlqp ? "Ask about group cohorts" : "Ask about group coaching"}
            </ArrowLink>
          </aside>
        </div>
      </div>

      <MobileCourseBar code={c.code} feeLabel={batch.next} href={main.href} actionLabel={main.label} />
    </div>
  )
}

/** Small card for another course with a batch: one line about the batch, no exam table. */
function RelatedCard({ course, cohort }: { course: Course; cohort: Cohort | undefined }) {
  const sessions = cohort?.numberOfSessions ?? coachingPages[course.slug]?.sessions
  const line = cohort?.start
    ? `${cohort.format} batch starts ${formatDate(cohort.start)}`
    : course.slug === "llqp"
      ? `Live Common Law exam preparation · ${sessions} sessions`
      : `Live online exam preparation · ${sessions} sessions`

  return (
    <article className="relative flex h-full flex-col rounded-panel bg-white p-6 shadow-[0_0_0_1px_rgb(0_0_0/0.08)] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring">
      <p className="text-sm font-semibold text-heading">{course.code}</p>
      <h3 className="mt-3 text-[1.125rem] leading-snug">
        <Link href={course.route} className="outline-hidden after:absolute after:inset-0 after:rounded-panel">
          {course.name}
        </Link>
      </h3>
      <p className="mt-3 mb-4 text-sm text-muted-foreground">{line}</p>
      <p className="mt-auto inline-flex items-center gap-1 text-[15px] font-medium text-link">
        View course <ArrowUpRight className="size-4" aria-hidden="true" />
      </p>
    </article>
  )
}
