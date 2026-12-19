"use client";

import * as React from "react";

import { courseCohort, findCohort, courseFor, type Cohort, type EnquiryIntent } from "@/lib/data/batches";
import { formatDate } from "@/components/course/format";
import { getCourse } from "@/lib/data/courses";

import { LeadForm } from "./lead-form";

const COPY: Record<EnquiryIntent, { heading: string; lead: string; submit: string; sent: string; done: string }> = {
  register: {
    heading: "Request registration",
    lead: "Send your details. I’ll confirm your enrollment and payment with you; this request is not a paid registration.",
    submit: "Request registration",
    sent: "Registration request sent",
    done: "Thank you. I’ll be in touch to confirm your enrollment and payment.",
  },
  interest: {
    heading: "Join the interest list",
    lead: "Share a few details and I’ll get back to you when the schedule is announced.",
    submit: "Join interest list",
    sent: "You’re on the interest list",
    done: "Thank you. I’ll email you when there is news about the batch.",
  },
  enquiry: {
    heading: "Tell me how I can help",
    lead: "Share a few details and I’ll get back to you.",
    submit: "Send enquiry",
    sent: "Enquiry sent",
    done: "Thank you. I’ll review your details and get in touch.",
  },
};

/** The one enquiry form for every course. The course and batch come from the page the person left. */
export function EnquiryForm({
  courseSlug,
  cohortId,
  cohorts,
  intent,
  lookingFor,
}: {
  /** Preselects "What are you looking for?". */
  lookingFor?: "one-to-one";
  courseSlug?: string;
  cohortId?: string;
  /** The published batches (getCohorts() on the server). */
  cohorts: Cohort[];
  intent: EnquiryIntent;
}) {
  const [slug, setSlug] = React.useState(courseSlug ?? "");
  const course = slug ? getCourse(slug) : undefined;
  // Keep the originating batch while its course is still selected; otherwise that course's next one.
  const origin = findCohort(cohorts, cohortId);
  const cohort = origin && courseFor(origin)?.slug === slug ? origin : slug ? courseCohort(cohorts, slug) : undefined;
  // Registration needs an open batch; changing to a course without one turns it into an enquiry.
  const active: EnquiryIntent = intent === "register" && cohort?.status !== "open" ? "enquiry" : intent;
  const copy = COPY[active];

  const batchName = cohort?.title.split(" – ")[1];
  const strip = course
    ? [course.code, batchName, cohort ? (cohort.start ? formatDate(cohort.start) : cohort.dayLabel) : null]
        .filter(Boolean)
        .join(" · ")
    : null;

  const sourcePath = `/contact?${new URLSearchParams({
    ...(slug && { course: slug }),
    ...(cohort && { cohort: cohort.id }),
    intent: active,
  })}`;

  return (
    <>
      <h2 className="text-[1.625rem]">{copy.heading}</h2>
      <p className="mt-2 mb-6 text-[15px] text-muted-foreground">{copy.lead}</p>
      {strip ? (
        <p className="mb-6 rounded-xl bg-surface-2 px-4 py-3" aria-live="polite">
          <span className="block text-xs text-muted-foreground">Course enquiry</span>
          <span className="font-semibold text-heading">{strip}</span>
        </p>
      ) : null}
      <LeadForm
        kind="contact"
        courseSlug={courseSlug}
        onCourseChange={setSlug}
        defaultLookingFor={lookingFor ?? (courseSlug ? "group" : "general")}
        messageContext={[copy.submit, cohort?.title].filter(Boolean).join(" · ")}
        sourcePath={sourcePath}
        submitLabel={copy.submit}
        successTitle={copy.sent}
        successMessage={copy.done}
        className="max-w-none"
      />
      <p className="mt-3 text-center text-sm text-muted-foreground">I’ll review your details and get in touch.</p>
    </>
  );
}
