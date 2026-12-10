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
    const course = await db.orm.public.Course
      .where({ slug: courseData.slug })
      .include("semesters", (semester) =>
        semester
          .where({ number: semesterData.number })
          .select("id")
          .include("subjects", (subject) =>
            subject.where({ number: subjectData.number }).select("id"),
          ),
      )
      .select("id")
      .first();

    const subjectModel = course?.semesters[0]?.subjects[0];
    if (!subjectModel) {
      throw new Error(
        `Disciplina não encontrada: Curso ${courseData.slug}, Etapa ${semesterData.number}, Disciplina ${subjectData.number}`,
      );
    }

    if (lessonsData.length === 0) {
      return;
    }

    const existingLessons = await db.orm.public.Lesson
      .where({ subjectId: subjectModel.id })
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
        subjectId: subjectModel.id,
      }));

    if (missingRows.length === 0) {
      return;
    }

    await db.execute(db.sql.public.lesson.insert(missingRows).build());
  }
}
