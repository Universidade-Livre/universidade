import "server-only";

import { toCourseFromModel } from "@/server/mappers/course.mapper";
import { CourseModel } from "@/server/models/course.model";
import { getAllCourseModels } from "@/server/repositories/course.repository";
import { Course } from "@/shared/types/course/course.interface";
import { cacheLife, cacheTag } from "next/cache";

export async function getAllCourses(): Promise<Course[]> {
  "use cache";
  cacheLife("catalog");
  cacheTag("course");

  const courses: CourseModel[] = await getAllCourseModels();
  return courses.map(toCourseFromModel);
}

// Derive single-course lookups from the cached catalog so slug routes incur 0 extra DB ops.
export async function getCourseBySlug(slug: string): Promise<Course | null> {
  "use cache";
  cacheLife("catalog");
  cacheTag("course", `course:${slug}`);

  const courses = await getAllCourses();
  return courses.find((course) => course.slug === slug) ?? null;
}
