import SubjectProgress from "@/features/progress/components/subject-progress/subject-progress";
import { getCourseBySlug } from "@/server/services/course.service";
import { getLessonsBySubjectId } from "@/server/services/lesson.service";
import {
  LessonParams,
  LessonParamsInput,
  lessonParamsSchema,
} from "@/shared/schemas/params.schema";
import { Course } from "@/shared/types/course/course.interface";
import { Lesson } from "@/shared/types/course/lesson.interface";
import { Subject } from "@/shared/types/course/subject.interface";
import { notFound } from "next/navigation";

export const LessonPage = async ({
  params: rawParams,
}: {
  params: Promise<LessonParamsInput>;
}) => {
  const params = lessonParamsSchema.safeParse(await rawParams);
  if (!params.success) {
    notFound();
  }

  const { courseSlug, semesterNumber, subjectNumber, lessonNumber }: LessonParams =
    params.data;
  const course: Course | null = await getCourseBySlug(courseSlug);
  const subject: Subject | undefined = course?.semesters
    .find((semester) => semester.number === semesterNumber)
    ?.subjects.find((item) => item.number === subjectNumber);
  if (!course || !subject) {
    notFound();
  }

  const lessons: Lesson[] | undefined = await getLessonsBySubjectId(subject.id);
  const lesson: Lesson | undefined = lessons?.find(
    (currentLesson) => currentLesson.number === lessonNumber,
  );
  if (!lessons || !lesson) {
    notFound();
  }

  return (
    <SubjectProgress
      course={course}
      subject={subject}
      lessons={lessons}
      currentLesson={lesson}
    />
  );
};

export default LessonPage;
