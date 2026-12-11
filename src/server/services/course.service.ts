import "server-only";

import { toCourseFromModel } from "@/server/mappers/course.mapper";
import { CourseModel } from "@/server/models/course.model";
import { getAllCourseModels, getCourseModelBySlug } from "@/server/repositories/course.repository";
import { Course } from "@/shared/types/course/course.interface";
import { unstable_cache } from "next/cache";

export const getCourseBySlug = unstable_cache(
  async (slug: string): Promise<Course | null> => {
    const course: CourseModel | null = await getCourseModelBySlug(slug);
    return course && toCourseFromModel(course);
  },
  ["service:course:get-by-slug"],
  {
    revalidate: false,
    tags: ["course"],
  },
);

export const getAllCourses = unstable_cache(
  async (): Promise<Course[]> => {
    const courses: CourseModel[] = await getAllCourseModels();
    return courses.map(toCourseFromModel);
  },
  ["service:course:get-all"],
  {
    revalidate: false,
    tags: ["course"],
  },
);
