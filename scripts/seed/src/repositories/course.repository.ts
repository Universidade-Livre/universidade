import { db } from "@/lib/prisma";
import type { Course as CourseData } from "@/types/course.interface";
import type { Subject as SubjectData } from "@/types/subject.interface";

const slugify = (text: string): string =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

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
          let subjectModel = await tx.orm.public.Subject.where({
            url: subjectData.url,
          })
            .select("id")
            .first();

          if (!subjectModel) {
            const baseSlug = slugify(subjectData.name);
            const existingSlug = await tx.orm.public.Subject.where({
              slug: baseSlug,
            })
              .select("id")
              .first();
            const slug = existingSlug ? `${baseSlug}-${courseData.slug}` : baseSlug;

            subjectModel = await tx.orm.public.Subject.create({
              slug,
              name: subjectData.name,
              category: courseData.alternativeName ?? courseData.name,
              url: subjectData.url,
            });

            if (subjectData.books.length > 0) {
              const bookRows = subjectData.books.map((book) => ({
                id: crypto.randomUUID(),
                name: book.name,
                url: book.url,
                subjectId: subjectModel!.id,
              }));
              await tx.execute(
                tx.sql.public.subject_book.insert(bookRows).build(),
              );
            }
          }

          await tx.orm.public.SemesterSubject.create({
            semesterId: semesterModel.id,
            subjectId: subjectModel.id,
            number: subjectData.number,
          });

          subjectMap.set(subjectData.name, {
            data: subjectData,
            id: subjectModel.id,
          });
        }
      }

      const prerequisiteRows: Array<{
        courseId: string;
        dependentId: string;
        prerequisiteId: string;
      }> = [];
      for (const { data: subjectData, id: dependentId } of subjectMap.values()) {
        for (const name of subjectData.prerequisites) {
          const prerequisite = subjectMap.get(name);
          if (!prerequisite) {
            throw new Error(`Pré-requisito "${name}" não encontrado`);
          }
          prerequisiteRows.push({
            courseId: courseModel.id,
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
