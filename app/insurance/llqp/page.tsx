import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CoursePage } from "@/components/course/course-page";
import { getCourse } from "@/lib/data/courses";
import { buildMetadata } from "@/lib/seo";

const course = getCourse("llqp");

export const metadata: Metadata = course
  ? buildMetadata({
      title: course.seo.title,
      description: course.seo.description,
      path: course.route,
    })
  : {};

// Re-check hourly so a batch leaves the page once its start date passes.
export const revalidate = 3600;

export default function LlqpPage() {
  if (!course) notFound();
  return <CoursePage course={course} />;
}
