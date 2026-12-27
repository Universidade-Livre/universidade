import "server-only";

import { toCourseFromModel } from "@/server/mappers/course.mapper";
import { CourseModel } from "@/server/models/course.model";
import { getAllCourseModels } from "@/server/repositories/course.repository";
import { CACHE_PROFILES, CACHE_TAGS } from "@/server/services/cache";
import { Course } from "@/shared/types/course/course.interface";
import { cacheLife, cacheTag } from "next/cache";
import { cache } from "react";

async function fetchAllCoursesCached(): Promise<Course[]> {
  "use cache";
  cacheLife(CACHE_PROFILES.catalog);
  cacheTag(CACHE_TAGS.course);

  const courses: CourseModel[] = await getAllCourseModels();
  return courses.map(toCourseFromModel);
}

// Per-request React.cache deduplication over cross-request Next.js `"use cache"`.
export const getAllCourses = cache(fetchAllCoursesCached);

// Derive single-course lookups from the cached catalog so slug routes incur 0 extra DB ops.
async function fetchCourseBySlugCached(slug: string): Promise<Course | null> {
  "use cache";
  cacheLife(CACHE_PROFILES.catalog);
  cacheTag(CACHE_TAGS.course, CACHE_TAGS.courseBySlug(slug));

  const courses = await getAllCourses();
  return courses.find((course) => course.slug === slug) ?? null;
}

export const getCourseBySlug = cache(fetchCourseBySlugCached);
