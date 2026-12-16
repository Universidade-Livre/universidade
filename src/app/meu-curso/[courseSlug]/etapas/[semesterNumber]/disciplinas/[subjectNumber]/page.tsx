import { getCourseBySlug } from "@/server/services/course.service";
import { getLessonsBySubjectId } from "@/server/services/lesson.service";
import { routes } from "@/shared/lib/routes";
import {
  SubjectParams,
  SubjectParamsInput,
  subjectParamsSchema,
} from "@/shared/schemas/params.schema";
import { Course } from "@/shared/types/course/course.interface";
import { Lesson } from "@/shared/types/course/lesson.interface";
import { notFound, redirect } from "next/navigation";

export const SubjectPage = async ({
  params: rawParams,
}: {
  params: Promise<SubjectParamsInput>;
}) => {
  const params = subjectParamsSchema.safeParse(await rawParams);
  if (!params.success) {
    notFound();
  }

  const { courseSlug, semesterNumber, subjectNumber }: SubjectParams = params.data;
  const course: Course | null = await getCourseBySlug(courseSlug);
  const subject = course?.semesters
    .find((semester) => semester.number === semesterNumber)
    ?.subjects.find((item) => item.number === subjectNumber);

  if (!course || !subject) {
    notFound();
  }

  const lessons: Lesson[] | undefined = await getLessonsBySubjectId(subject.id);
  if (!lessons || lessons.length === 0) {
    notFound();
  }

  const firstLessonNumber: number = Math.min(
    ...lessons.map((lesson) => lesson.number),
  );
  redirect(
    routes.myCourseLesson(
      courseSlug,
      semesterNumber,
      subjectNumber,
      firstLessonNumber,
    ),
  );
};

export default SubjectPage;
