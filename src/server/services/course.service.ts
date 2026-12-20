import "server-only";

import { toCourseFromModel } from "@/server/mappers/course.mapper";
import { CourseModel } from "@/server/models/course.model";
import { getAllCourseModels } from "@/server/repositories/course.repository";
import { createCachedQuery } from "@/server/services/cache";
import { Course } from "@/shared/types/course/course.interface";
import { cache } from "react";

const COURSE_CACHE_REVALIDATE_SECONDS = 3600;
const COURSE_MEMORY_TTL_MS = 5 * 60 * 1000;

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
