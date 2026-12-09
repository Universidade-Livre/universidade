import "server-only";

import { prisma } from "@/lib/prisma";
import { SubjectModel } from "@/server/models/subject.model";

const subjectInclude = {
  lessons: {
    select: {
      id: true,
      durationSeconds: true,
    },
    orderBy: { number: "asc" as const },
  },
  books: true,
  dependents: {
    include: {
      prerequisite: true,
    },
  },
  semester: {
    select: {
      id: true,
      number: true,
      course: {
        select: {
          slug: true,
          name: true,
          alternativeName: true,
        },
      },
    },
  },
};

export async function getSubjectModelsByLessonIds(lessonIds: string[]): Promise<SubjectModel[]> {
  if (lessonIds.length === 0) {
    return [];
  }

  return await prisma.subject.findMany({
    where: {
      lessons: {
        some: { id: { in: lessonIds } },
      },
    },
    orderBy: { number: "asc" },
    include: subjectInclude,
  });
}

export async function getSubjectModelsByUserId(userId: string): Promise<SubjectModel[]> {
  return await prisma.subject.findMany({
    where: {
      lessons: {
        some: {
          progresses: {
            some: { userId },
          },
        },
      },
    },
    orderBy: { number: "asc" },
    include: subjectInclude,
  });
}
