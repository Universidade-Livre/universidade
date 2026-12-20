import "server-only";

import { toCourseFromModel } from "@/server/mappers/course.mapper";
import { CourseModel } from "@/server/models/course.model";
import { getAllCourseModels } from "@/server/repositories/course.repository";
import { createCachedQuery } from "@/server/services/cache";
import { Course } from "@/shared/types/course/course.interface";
import { cache } from "react";

// Curriculum tracks change less than once a month: cache for 30 days on the server (L2)
// and 24 hours in-process (L1), still revocable on demand via the "course" cache tag.
const COURSE_CACHE_REVALIDATE_SECONDS = 2_592_000;
const COURSE_MEMORY_TTL_MS = 24 * 60 * 60 * 1000;

export const getAllCourses = createCachedQuery(
  async (): Promise<Course[]> => {
    const courses: CourseModel[] = await getAllCourseModels();
    return courses.map(toCourseFromModel);
  },
  ["service:course:get-all"],
  {
    revalidate: COURSE_CACHE_REVALIDATE_SECONDS,
    memoryTtlMs: COURSE_MEMORY_TTL_MS,
    maxEntries: 1,
    tags: ["course"],
  },
);

// Derive single-course lookups from the cached catalog so slug routes incur 0 extra DB ops.
export const getCourseBySlug = cache(
  async (slug: string): Promise<Course | null> => {
    const courses = await getAllCourses();
    return courses.find((course) => course.slug === slug) ?? null;
  },
);
