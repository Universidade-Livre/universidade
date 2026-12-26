import { getAllCourses } from "@/server/services/course.service";
import { getSubjectCatalog } from "@/server/services/subject.service";
import { routes } from "@/shared/lib/routes";
import { SITE_URL } from "@/shared/lib/site";
import type { MetadataRoute } from "next";
import { connection } from "next/server";

const toAbsoluteUrl = (path: string): string => `${SITE_URL}${path}`;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Defer DB-backed catalog lookup to request time so builds succeed without a live database;
  // getAllCourses() and getSubjectCatalog() are cached via Next.js `"use cache"` (`catalog` profile).
  await connection();
  const [courses, subjects] = await Promise.all([
    getAllCourses(),
    getSubjectCatalog(),
  ]);

  const entries: MetadataRoute.Sitemap = [
    {
      url: toAbsoluteUrl(routes.home()),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: toAbsoluteUrl(routes.subjects()),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: toAbsoluteUrl(routes.curriculum()),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: toAbsoluteUrl(routes.myCourse()),
      changeFrequency: "weekly",
      priority: 0.8,
    },
  ];

  const seenLessonIds = new Set<string>();

  for (const course of courses) {
    entries.push(
      {
        url: toAbsoluteUrl(routes.curriculum(course.slug)),
        changeFrequency: "weekly",
        priority: 0.8,
      },
      {
        url: toAbsoluteUrl(routes.myCourse(course.slug)),
        changeFrequency: "weekly",
        priority: 0.7,
      },
    );
  }

  for (const subject of subjects) {
    entries.push({
      url: toAbsoluteUrl(routes.subject(subject.slug)),
      changeFrequency: "weekly",
      priority: 0.75,
    });

    if (subject.firstLessonId && !seenLessonIds.has(subject.firstLessonId)) {
      seenLessonIds.add(subject.firstLessonId);
      entries.push({
        url: toAbsoluteUrl(routes.lesson(subject.firstLessonId)),
        changeFrequency: "monthly",
        priority: 0.6,
      });
    }
  }

  return entries;
}
