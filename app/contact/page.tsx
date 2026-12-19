import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";

import { VipinPhoto } from "@/components/course/vipin-photo";
import { PageSection, PageShell } from "@/components/course/page-shell";
import { FormCard } from "@/components/course/form-card";
import { EnquiryForm } from "@/components/forms/enquiry-form";
import { ArrowLink } from "@/components/ui/arrow-link";
import { courseFor, findCohort, type EnquiryIntent } from "@/lib/data/batches";
import { getCohorts } from "@/lib/data/batches-source";
import { getCourse } from "@/lib/data/courses";
import { buildMetadata } from "@/lib/seo";
import { appUrl } from "@/lib/app-links";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = buildMetadata({
  title: "Contact Vipin Garg: Ask About a Course",
  description:
    "Ask Vipin Garg about an exam, a class date or a group enrollment. Share your exam name, target exam date and availability and we will reply by email.",
  path: "/contact",
});

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function ContactPage({ searchParams }: Props) {
  const sp = await searchParams;
  // Only known ids are kept; never echo free text from the URL.
  const cohorts = await getCohorts();
  const cohort = findCohort(cohorts, one(sp.cohort));
  const slug = one(sp.course) ?? (cohort ? courseFor(cohort)?.slug : undefined);
  const course = slug ? getCourse(slug) : undefined;
  const rawIntent = one(sp.intent);
  const intent: EnquiryIntent = rawIntent === "register" || rawIntent === "interest" ? rawIntent : "enquiry";
  const lookingFor = one(sp.coaching) === "one-to-one" ? ("one-to-one" as const) : undefined;
  const { email, phone, whatsapp, responseTime } = siteConfig.contact;

  return (
    <PageShell
      crumbs={[{ name: "Contact", href: "/contact" }]}
      title="Talk to Vipin"
      lead="Let’s discuss your exam, your study progress and the coaching option that works for you."
    >
      <PageSection tone="band" className="max-sm:py-10 lg:py-12">
        {/* Phones: form first, then the profile. Desktop: profile left, form right. */}
        <div className="grid gap-6 lg:grid-cols-12 lg:items-start lg:gap-8">
          <div className="min-w-0 lg:col-span-8 lg:col-start-5 lg:row-start-1">
            <FormCard>
              <EnquiryForm
                key={`${course?.slug}-${cohort?.id}-${intent}-${lookingFor}`}
                courseSlug={course?.slug}
                cohortId={cohort?.id}
                cohorts={cohorts}
                intent={intent}
                lookingFor={lookingFor}
              />
            </FormCard>
          </div>
          <aside className="min-w-0 lg:col-span-4 lg:col-start-1 lg:row-start-1" aria-label="About Vipin and contact details">
            <FormCard>
              <VipinPhoto size={140} priority />
              <h2 className="mt-5 text-[1.625rem]">{siteConfig.instructor.name}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{siteConfig.instructor.role}</p>
              <p className="mt-4 text-[15px]">
                I help candidates prepare for Canadian financial certification exams through live classes and practical
                exam-focused learning.
              </p>

              <h3 className="mt-6 border-t border-black/[0.08] pt-5">Get in touch</h3>
              <dl className="mt-3 space-y-4 text-[15px]">
                <ContactItem label="Email" value={email} href={`mailto:${email}`} />
                {phone ? <ContactItem label="Phone" value={phone} href={`tel:${phone.replace(/\s/g, "")}`} /> : null}
                {whatsapp ? <ContactItem label="WhatsApp" value="Message on WhatsApp" href={whatsapp} external /> : null}
              </dl>
              {responseTime ? <p className="mt-3 text-[15px] text-muted-foreground">{responseTime}</p> : null}

              <div className="mt-6 border-t border-black/[0.08] pt-4">
                <p className="text-sm font-semibold text-heading">Already a student?</p>
                <ArrowLink href={appUrl("login", { campaign: "contact" })}>Log in to the learning app</ArrowLink>
              </div>
            </FormCard>
          </aside>
        </div>
        <ArrowLink href="/upcoming-batches" className="mt-6">View Upcoming Batches</ArrowLink>
      </PageSection>
    </PageShell>
  );
}

function ContactItem({
  label,
  value,
  href,
  external,
}: {
  label: string;
  value: string;
  href: string;
  external?: boolean;
}) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd>
        <a
          href={href}
          target={external ? "_blank" : undefined}
          rel={external ? "noopener" : undefined}
          className="inline-flex min-h-8 items-center gap-1 rounded-sm break-all text-link underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {value}
          {external ? (
            <>
              <ArrowUpRight aria-hidden="true" className="size-4 shrink-0" />
              <span className="sr-only">(opens in a new tab)</span>
            </>
          ) : null}
        </a>
      </dd>
    </div>
  );
}
