import { db } from "@/lib/prisma";
import type { Course as CourseData } from "@/types/course.interface";
import type { Lesson as LessonData } from "@/types/lesson.interface";
import type { Semester as SemesterData } from "@/types/semester.interface";
import type { Subject as SubjectData } from "@/types/subject.interface";

export default class LessonRepository {
  static async create(
    courseData: CourseData,
    semesterData: SemesterData,
    subjectData: SubjectData,
    lessonsData: LessonData[],
  ): Promise<void> {
    const course = await db.orm.public.Course.where({ slug: courseData.slug })
      .include("semesters", (semester) =>
        semester
          .where({ number: semesterData.number })
          .select("id")
          .include("subjects", (semesterSubject) =>
            semesterSubject
              .where({ number: subjectData.number })
              .select("subjectId"),
          ),
      )
      .select("id")
      .first();

    const subjectId = course?.semesters[0]?.subjects[0]?.subjectId;
    if (!subjectId) {
      throw new Error(
        `Disciplina não encontrada: Curso ${courseData.slug}, Etapa ${semesterData.number}, Disciplina ${subjectData.number}`,
      );
    }

    if (lessonsData.length === 0) {
      return;
    }

    const existingLessons = await db.orm.public.Lesson.where({ subjectId })
      .select("number")
      .all();

    const existingNumbers = new Set(existingLessons.map((lesson) => lesson.number));
    const missingRows = lessonsData
      .filter((lessonData) => !existingNumbers.has(lessonData.number))
      .map((lessonData) => ({
        id: crypto.randomUUID(),
        number: lessonData.number,
        name: lessonData.name,
        durationSeconds: lessonData.durationSeconds ?? null,
        embedUrl: lessonData.embedUrl,
        subjectId,
      }));

    if (missingRows.length > 0) {
      await db.execute(db.sql.public.lesson.insert(missingRows).build());
    }

    const allSubjectLessons = await db.orm.public.Lesson.where({ subjectId })
      .orderBy((lesson) => lesson.number.asc())
      .select("id", "durationSeconds")
      .all();

    await db.orm.public.Subject.where({ id: subjectId }).update({
      lessonsCount: allSubjectLessons.length,
      lessonsDurationSeconds: allSubjectLessons.reduce(
        (acc, lesson) => acc + (lesson.durationSeconds ?? 0),
        0,
      ),
      firstLessonId: allSubjectLessons[0]?.id ?? null,
    });
  }
}
