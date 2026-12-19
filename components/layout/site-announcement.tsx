import { GENERIC_BANNER, bannerCohort, cohortDateLabel, cohortTimingLabel } from "@/lib/data/batches"
import { getLmsBanner } from "@/lib/data/banner-source"
import { getCohorts } from "@/lib/data/batches-source"
import { getAnnouncement } from "@/lib/feature-flags"

import { AnnouncementBar } from "./announcement-bar"
import type { Announcement } from "./announcement-state"

/**
 * Server wrapper. The text comes from the LMS admin (Website › Top banner); when the LMS cannot be reached
 * it falls back to config/feature-flags.json. Renders nothing when off or invalid.
 * With `"source": "cohorts"` the bar follows the client rule: it names a cohort only when it is
 * published, open and starts in the future ("Upcoming group classes · IFC · [date] · View Upcoming Batches");
 * otherwise it shows the neutral all-batches message. It never makes up a date.
 */
export async function SiteAnnouncement() {
  const lms = await getLmsBanner()
  const a = lms === undefined ? getAnnouncement() : lms
  if (!a) return null

  let announcement: Announcement
  if (a.source === "cohorts") {
    const c = bannerCohort(await getCohorts())
    announcement = c
      ? {
          id: `cohort-${c.id}-${c.start}`,
          badge: "Upcoming group classes",
          title: c.course,
          message: c.startTime ? `${cohortDateLabel(c)} · ${cohortTimingLabel(c).split("·").pop()?.trim()}` : cohortDateLabel(c),
          href: GENERIC_BANNER.href,
          linkLabel: GENERIC_BANNER.linkLabel,
          dismissible: a.dismissible,
        }
      : {
          id: "upcoming-batches-generic",
          title: GENERIC_BANNER.badge,
          message: GENERIC_BANNER.message,
          href: GENERIC_BANNER.href,
          linkLabel: GENERIC_BANNER.linkLabel,
          dismissible: a.dismissible,
        }
  } else {
    announcement = {
      id: a.id,
      message: a.message,
      badge: a.badge,
      title: a.title,
      href: a.href,
      linkLabel: a.linkLabel,
      dismissible: a.dismissible,
    }
  }

  return <AnnouncementBar announcement={announcement} />
}
