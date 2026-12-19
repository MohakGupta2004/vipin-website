/**
 * Page copy for the courses that have a live group batch page (IFC, CIRE, LLQP), from the client's
 * course detail previews (December 2026). Course facts stay in courses.ts; dates, days and status
 * come from the batch record in batches.ts, so they cannot differ from /upcoming-batches.
 */

export type LinkItem = { label: string; href: string }

export type CoachingPageContent = {
  subtitle: string
  /** Bold line under the summary: what this coaching is not. `rest` continues in normal weight. */
  notice: { strong: string; rest?: string }
  /** Used only when no batch is listed; otherwise the batch record decides. */
  sessions: number
  hours: number
  instructorBio: string
  careerText?: string
  syllabusLink?: LinkItem
  examRows: { label: string; value: string }[]
  officialLinks: LinkItem[]
  officialRegistration: { label: string; value: string }
  included: string[]
  related: string[]
}

const BIO =
  "I have around 10 years of experience teaching finance and financial certification exams. My focus is helping you understand the concepts and apply them confidently."

const CSI_IFC = "https://www.csi.ca/en/learning/courses/ifc/exam-credits"

export const coachingPages: Record<string, CoachingPageContent> = {
  ifc: {
    subtitle: "Investment Funds in Canada",
    notice: {
      strong:
        "I provide independent IFC exam preparation. Official course enrollment and examination are handled separately through CSI.",
    },
    sessions: 10,
    hours: 20,
    instructorBio: BIO,
    syllabusLink: { label: "View CSI’s official exam topics", href: CSI_IFC },
    examRows: [
      { label: "Exam organization", value: "Canadian Securities Institute (CSI)" },
      { label: "Questions", value: "100 multiple-choice questions" },
      { label: "Time allowed", value: "3 hours" },
    ],
    officialLinks: [{ label: "Official CSI exam information", href: CSI_IFC }],
    officialRegistration: { label: "Official registration", value: "Separate through CSI" },
    included: [
      "Guided examples and revision notes",
      "Chapter practice tests and mock exams",
      "Recorded sessions and access to the learning app",
    ],
    related: ["cire", "llqp"],
  },
  cire: {
    subtitle: "Canadian Investment Regulatory Exam",
    notice: {
      strong:
        "I provide independent exam preparation. CIRO does not require a preparatory course; official exam enrolment is completed separately through the CIRO Exam Hub.",
    },
    sessions: 9,
    hours: 18,
    instructorBio: BIO,
    syllabusLink: {
      label: "View the official nine-element syllabus",
      href: "https://www.ciro.ca/media/12246/download",
    },
    examRows: [
      { label: "Exam organization", value: "CIRO · delivered with Fitch Learning" },
      { label: "Questions", value: "110 multiple-choice questions" },
      { label: "Time allowed", value: "2 hours" },
    ],
    officialLinks: [
      {
        label: "Official CIRO CIRE page",
        href: "https://www.ciro.ca/registered-individuals/proficiency/exam-hub/canadian-investment-regulatory-exam-cire",
      },
    ],
    officialRegistration: { label: "Official registration", value: "Separate through the CIRO Exam Hub" },
    included: [
      "Element-by-element study material and revision notes",
      "Practice tests and mock exams",
      "Recorded sessions and access to the learning app",
    ],
    related: ["ifc", "llqp"],
  },
  llqp: {
    subtitle: "Life Licence Qualification Program | Common Law exam preparation",
    notice: {
      strong: "I provide independent exam preparation and am not an approved LLQP course provider.",
      rest: "Complete the required course and certification through an approved provider before registering for your licensing exams.",
    },
    sessions: 11,
    hours: 22,
    instructorBio:
      "I have around 10 years of finance teaching experience, focusing on understanding concepts and applying them to exam-style questions.",
    examRows: [
      { label: "Exam administration", value: "Provincial or territorial regulator / designated exam administrator" },
      {
        label: "Questions",
        value: "Life, A&S and segregated funds/annuities: 35 each. Ethics: 25. Each includes 5 unscored pilot questions.",
      },
      { label: "Time allowed", value: "75 minutes per module" },
      {
        label: "Exam format",
        value: "Multiple-choice; approved reference material is provided during the exam.",
      },
    ],
    officialLinks: [
      {
        label: "Official BC exam guide",
        href: "https://www.insurancecouncilofbc.com/llqp/exam-information-and-registration/about-the-exam/in-person-exams/",
      },
      {
        label: "Alberta exam information",
        href: "https://www.abcouncil.ab.ca/applying-for-a-license/exam-prerequisites-preparation/life-license-qualification-program-llqp/",
      },
    ],
    officialRegistration: {
      label: "Approved course & certification",
      value: "Complete through a provider approved by your licensing regulator.",
    },
    included: [
      "Guided examples and revision notes",
      "Practice tests and mock exams",
      "Recorded sessions and access to the learning app",
    ],
    related: ["ifc"],
  },
}

export const llqpProviders = [
  "Canadian Securities Institute (CSI)",
  "Business Career College",
  "SeeWhy Learning",
  "REMIC",
  "Oliver Publishing (Oliver’s Learning)",
  "Advocis",
]

export const llqpProviderLinks: LinkItem[] = [
  { label: "CISRO provider directory", href: "https://www.cisro-ocra.com/CourseProviders" },
  { label: "BC approved providers", href: "https://www.insurancecouncilofbc.com/llqp/llqp-course-providers/" },
  {
    label: "Ontario approved providers",
    href: "https://www.fsrao.ca/licensing/life-and-accident-sickness-agent/life-licence-qualification-program-llqp",
  },
]

export const llqpCoverage = [
  { module: "Life insurance", covers: "Life insurance products, client needs and policy recommendations." },
  {
    module: "Accident and sickness insurance",
    covers: "Health-related insurance products, income protection and client needs.",
  },
  {
    module: "Segregated funds and annuities",
    covers: "Insurance-based investments, annuities, suitability and product features.",
  },
  {
    module: "Ethics and professional practice (Common Law)",
    covers: "Professional responsibilities, ethical conduct and applicable common law principles.",
  },
]
