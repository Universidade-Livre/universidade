import { db } from "@/lib/prisma";
import type { Course as CourseData } from "@/types/course.interface";
import type { Subject as SubjectData } from "@/types/subject.interface";

export default class CourseRepository {
  static async create(courseData: CourseData): Promise<void> {
    await db.transaction(async (tx) => {
      const courseModel = await tx.orm.public.Course.create({
        slug: courseData.slug,
        name: courseData.name,
        alternativeName: courseData.alternativeName ?? null,
      });

      const subjectMap = new Map<string, { data: SubjectData; id: string }>();
      for (const semesterData of courseData.semesters) {
        const semesterModel = await tx.orm.public.Semester.create({
          number: semesterData.number,
          courseId: courseModel.id,
        });

        for (const subjectData of semesterData.subjects) {
          const subjectModel = await tx.orm.public.Subject.create({
            number: subjectData.number,
            name: subjectData.name,
            url: subjectData.url,
            semesterId: semesterModel.id,
          });

          if (subjectData.books.length > 0) {
            const bookRows = subjectData.books.map((book) => ({
              id: crypto.randomUUID(),
              name: book.name,
              url: book.url,
              subjectId: subjectModel.id,
            }));
            await tx.execute(tx.sql.public.subject_book.insert(bookRows).build());
          }

          subjectMap.set(subjectData.name, {
            data: subjectData,
            id: subjectModel.id,
          });
        }
      }

      const prerequisiteRows: Array<{ dependentId: string; prerequisiteId: string }> = [];
      for (const { data: subjectData, id: dependentId } of subjectMap.values()) {
        for (const name of subjectData.prerequisites) {
          const prerequisite = subjectMap.get(name);
          if (!prerequisite) {
            throw new Error(`Pré-requisito "${name}" não encontrado`);
          }
          prerequisiteRows.push({
            dependentId,
            prerequisiteId: prerequisite.id,
          });
        }
      }

      if (prerequisiteRows.length > 0) {
        await tx.execute(
          tx.sql.public.subject_prerequisite.insert(prerequisiteRows).build(),
        );
      }
    });
  }
}
