import "server-only";

import { db } from "@/server/db/client";
import { SubjectModel, SubjectTrackModel } from "@/server/models/subject.model";

type RawSemesterTrackRow = {
  number: number;
  semester: {
    id: string;
    number: number;
    course: {
      slug: string;
      name: string;
      alternativeName: string | null;
    } | null;
  } | null;
};

type RawSubjectDetailRow = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  category: string | null;
  lessonsCount: number;
  lessonsDurationSeconds: number;
  firstLessonId: string | null;
  books: Array<{ id: string; name: string; url: string }>;
  dependents: Array<{
    prerequisite: { id: string; slug: string; name: string } | null;
  }>;
  semesters: RawSemesterTrackRow[];
};

type RawSubjectProgressRow = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  category: string | null;
  lessonsCount: number;
  lessonsDurationSeconds: number;
  firstLessonId: string | null;
  semesters: RawSemesterTrackRow[];
};

const normalizeTracks = (
  semesters: ReadonlyArray<RawSemesterTrackRow>,
): SubjectTrackModel[] =>
  semesters.flatMap((entry): SubjectTrackModel[] => {
    if (!entry.semester?.course) {
      return [];
    }

    return [
      {
        number: entry.number,
        semester: {
          id: entry.semester.id,
          number: entry.semester.number,
          course: entry.semester.course,
        },
      },
    ];
  });

const normalizeSubjectDetailRow = (
  subject: RawSubjectDetailRow,
): SubjectModel => {
  const tracks = normalizeTracks(subject.semesters);

  return {
    id: subject.id,
    slug: subject.slug,
    name: subject.name,
    description: subject.description,
    category: subject.category,
    number: tracks[0]?.number ?? 0,
    lessonsCount: subject.lessonsCount,
    lessonsDurationSeconds: subject.lessonsDurationSeconds,
    firstLessonId: subject.firstLessonId,
    books: subject.books,
    tracks,
    prerequisites: subject.dependents.flatMap((dep) =>
      dep.prerequisite
        ? [
            {
              id: dep.prerequisite.id,
              slug: dep.prerequisite.slug,
              name: dep.prerequisite.name,
              number: 0,
            },
          ]
        : [],
    ),
  };
};

const normalizeSubjectProgressRow = (
  subject: RawSubjectProgressRow,
): SubjectModel => {
  const tracks = normalizeTracks(subject.semesters);

  return {
    id: subject.id,
    slug: subject.slug,
    name: subject.name,
    description: subject.description,
    category: subject.category,
    number: tracks[0]?.number ?? 0,
    lessonsCount: subject.lessonsCount,
    lessonsDurationSeconds: subject.lessonsDurationSeconds,
    firstLessonId: subject.firstLessonId,
    books: [],
    prerequisites: [],
    tracks,
  };
};

const subjectDetailQuery = () =>
  db.orm.public.Subject.select(
    "id",
    "slug",
    "name",
    "description",
    "category",
    "lessonsCount",
    "lessonsDurationSeconds",
    "firstLessonId",
  )
    .include("books", (book) => book.select("id", "name", "url"))
    .include("dependents", (dep) =>
      dep.include("prerequisite", (prereq) =>
        prereq.select("id", "slug", "name"),
      ),
    )
    .include("semesters", (semesterSubject) =>
      semesterSubject
        .select("number")
        .include("semester", (semester) =>
          semester
            .select("id", "number")
            .include("course", (course) =>
              course.select("slug", "name", "alternativeName"),
            ),
        ),
    );

export async function getSubjectModelBySlugOrId(
  slugOrId: string,
): Promise<SubjectModel | null> {
  const bySlug = await subjectDetailQuery().where({ slug: slugOrId }).first();
  if (bySlug) {
    return normalizeSubjectDetailRow(bySlug);
  }

  const byId = await subjectDetailQuery().where({ id: slugOrId }).first();
  return byId ? normalizeSubjectDetailRow(byId) : null;
}

export async function getSubjectFirstLessonIdModel(
  slugOrId: string,
): Promise<string | null> {
  const subject =
    (await db.orm.public.Subject.where({ slug: slugOrId })
      .select("id", "firstLessonId")
      .first()) ??
    (await db.orm.public.Subject.where({ id: slugOrId })
      .select("id", "firstLessonId")
      .first());

  if (!subject) {
    return null;
  }

  if (subject.firstLessonId) {
    return subject.firstLessonId;
  }

  const firstLesson = await db.orm.public.Lesson.where({
    subjectId: subject.id,
  })
    .orderBy((lesson) => lesson.number.asc())
    .select("id")
    .first();

  return firstLesson?.id ?? null;
}

const fetchProgressSubjectsByIds = async (
  subjectIds: string[],
): Promise<SubjectModel[]> => {
  if (subjectIds.length === 0) {
    return [];
  }

  const subjects = await db.orm.public.Subject.where((subject) =>
    subject.id.in(subjectIds),
  )
    .orderBy((subject) => subject.name.asc())
    .select(
      "id",
      "slug",
      "name",
      "description",
      "category",
      "lessonsCount",
      "lessonsDurationSeconds",
      "firstLessonId",
    )
    .include("semesters", (semesterSubject) =>
      semesterSubject
        .select("number")
        .include("semester", (semester) =>
          semester
            .select("id", "number")
            .include("course", (course) =>
              course.select("slug", "name", "alternativeName"),
            ),
        ),
    )
    .all();

  return subjects.map(normalizeSubjectProgressRow);
};

const groupLessonIdsBySubject = (
  rows: ReadonlyArray<{ id: string; subjectId: string }>,
): Map<string, string[]> => {
  const grouped = new Map<string, string[]>();
  for (const row of rows) {
    const list = grouped.get(row.subjectId);
    if (list) {
      list.push(row.id);
    } else {
      grouped.set(row.subjectId, [row.id]);
    }
  }
  return grouped;
};

export async function getProgressSubjectsByLessonIds(
  lessonIds: string[],
): Promise<{
  subjects: SubjectModel[];
  completedBySubjectId: Map<string, string[]>;
}> {
  if (lessonIds.length === 0) {
    return { subjects: [], completedBySubjectId: new Map() };
  }

  const matchedLessons = await db.orm.public.Lesson.where((lesson) =>
    lesson.id.in(lessonIds),
  )
    .orderBy((lesson) => lesson.number.asc())
    .select("id", "subjectId")
    .all();

  const completedBySubjectId = groupLessonIdsBySubject(matchedLessons);
  const subjects = await fetchProgressSubjectsByIds([
    ...completedBySubjectId.keys(),
  ]);

  return { subjects, completedBySubjectId };
}

export async function getProgressSubjectsByUserId(userId: string): Promise<{
  subjects: SubjectModel[];
  completedBySubjectId: Map<string, string[]>;
  lastLessonIdBySubjectId: Map<string, string | null>;
}> {
  const [completedLessons, subjectSummaries] = await Promise.all([
    db.orm.public.Lesson.where((lesson) =>
      lesson.progresses.some((progress) => progress.userId.eq(userId)),
    )
      .orderBy((lesson) => lesson.number.asc())
      .select("id", "subjectId")
      .all(),
    db.orm.public.UserSubjectProgress.where({ userId })
      .orderBy((summary) => summary.updatedAt.desc())
      .select("subjectId", "lastLessonId")
      .all(),
  ]);

  const completedBySubjectId = groupLessonIdsBySubject(completedLessons);
  const lastLessonIdBySubjectId = new Map<string, string | null>(
    subjectSummaries.map((item) => [item.subjectId, item.lastLessonId]),
  );

  const orderedSubjectIds = Array.from(
    new Set([
      ...subjectSummaries.map((item) => item.subjectId),
      ...completedBySubjectId.keys(),
    ]),
  ).filter((subjectId) => completedBySubjectId.has(subjectId));

  const subjects = await fetchProgressSubjectsByIds(orderedSubjectIds);
  const subjectById = new Map(subjects.map((subject) => [subject.id, subject]));
  const orderedSubjects = orderedSubjectIds.flatMap((id) => {
    const found = subjectById.get(id);
    return found ? [found] : [];
  });

  return {
    subjects: orderedSubjects,
    completedBySubjectId,
    lastLessonIdBySubjectId,
  };
}
