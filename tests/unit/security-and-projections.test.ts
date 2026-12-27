import { toCourseTrackCardItem } from "@/features/courses/lib/catalog";
import {
  getSubjectActionHref,
  getSubjectOriginLabel,
} from "@/features/courses/lib/subject-catalog";
import { getSubjectArtwork } from "@/features/progress/components/workspace/dashboard/subjectIsometricArt";
import {
  computeStudyHubCourseProgress,
  toStudyHubCourseItem,
} from "@/features/progress/lib/course-progress-summary";
import {
  loginActionPayloadSchema,
  passwordSchema,
  sanitizeInternalRedirect,
  signUpActionPayloadSchema,
  signUpSchema,
} from "@/shared/schemas/auth.schema";
import { getSubjectsGroupedByLessonIdsSchema } from "@/shared/schemas/subject.schema";
import {
  syncLessonsOutputSchema,
  syncLessonsSchema,
  toggleLessonProgressOutputSchema,
  toggleLessonProgressSchema,
} from "@/shared/schemas/user-lesson-progress.schema";
import type { Course } from "@/shared/types/course/course.interface";
import { describe, expect, it } from "vitest";

const sampleCourse: Course = {
  id: "course-1",
  slug: "ciencia-da-computacao",
  name: "Ciência da Computação",
  alternativeName: "Computação",
  description: "Trilha completa.",
  semesters: [
    {
      id: "sem-1",
      number: 1,
      subjectsDurationSeconds: 7200,
      subjects: [
        {
          id: "sub-1",
          slug: "algoritmos",
          name: "Algoritmos",
          description: null,
          category: "Computação",
          number: 1,
          lessons: 10,
          lessonsDurationSeconds: 3600,
          firstLessonId: "lesson-1",
          books: [{ id: "book-1", name: "CLRS", url: "https://example.com/clrs" }],
          prerequisites: [],
          tracks: [],
        },
        {
          id: "sub-2",
          slug: "calculo",
          name: "Cálculo",
          description: null,
          category: "Matemática",
          number: 2,
          lessons: 10,
          lessonsDurationSeconds: 3600,
          firstLessonId: "lesson-2",
          books: [],
          prerequisites: [],
          tracks: [],
        },
      ],
    },
  ],
};

describe("auth redirect sanitization & action payload schemas", () => {
  it("allows safe internal relative paths and rejects open redirects or control chars", () => {
    expect(sanitizeInternalRedirect("/meu-curso")).toBe("/meu-curso");
    expect(sanitizeInternalRedirect(["/cursos?q=algo", "/other"])).toBe(
      "/cursos?q=algo",
    );
    expect(sanitizeInternalRedirect("https://evil.example")).toBeUndefined();
    expect(sanitizeInternalRedirect("//evil.example")).toBeUndefined();
    expect(sanitizeInternalRedirect("/\\evil.example")).toBeUndefined();
    expect(sanitizeInternalRedirect("/\t/evil.example")).toBeUndefined();
    expect(sanitizeInternalRedirect("/\t\\evil.example")).toBeUndefined();
    expect(sanitizeInternalRedirect("/%2f/evil.example")).toBeUndefined();
    expect(sanitizeInternalRedirect("/a\\b")).toBeUndefined();
    expect(sanitizeInternalRedirect("/login")).toBeUndefined();
    expect(sanitizeInternalRedirect("/sign-up")).toBeUndefined();
    expect(sanitizeInternalRedirect("/api/auth/sign-out")).toBeUndefined();
    expect(sanitizeInternalRedirect("/ok\r\nSet-Cookie: bad")).toBeUndefined();
    expect(sanitizeInternalRedirect(`/${"a".repeat(520)}`)).toBeUndefined();
    expect(sanitizeInternalRedirect("")).toBeUndefined();
    expect(sanitizeInternalRedirect(undefined)).toBeUndefined();
  });

  it("rejects whitespace-padded passwords, control chars, and BiDi overrides in auth schemas", () => {
    expect(passwordSchema.safeParse("       a").success).toBe(false);
    expect(passwordSchema.safeParse("abc\u200bdefgh").success).toBe(false);
    expect(passwordSchema.safeParse("validPass1\n").success).toBe(false);
    expect(passwordSchema.safeParse("ValidPassword123").success).toBe(true);

    expect(
      signUpSchema.safeParse({
        name: "Ana\u202eAdmin",
        email: "ana@example.com",
        password: "password123",
        confirmPassword: "password123",
      }).success,
    ).toBe(false);
  });

  it("validates login and sign-up action payload schemas including redirectTo length", () => {
    expect(
      loginActionPayloadSchema.safeParse({
        email: "user@example.com",
        password: "secret",
        rememberMe: true,
        redirectTo: "/meu-curso",
      }).success,
    ).toBe(true);

    expect(
      loginActionPayloadSchema.safeParse({
        email: "user@example.com",
        password: "secret",
        rememberMe: false,
        redirectTo: `/${"x".repeat(512)}`,
      }).success,
    ).toBe(false);

    expect(
      signUpActionPayloadSchema.safeParse({
        name: "Ana",
        email: "ana@example.com",
        password: "password123",
        confirmPassword: "password123",
        redirectTo: "/cursos",
      }).success,
    ).toBe(true);
  });
});

describe("tRPC lesson ID input and mutation output schemas", () => {
  it("rejects malformed lesson IDs in subject and progress input schemas", () => {
    expect(
      toggleLessonProgressSchema.safeParse({ lessonId: "cmlpywywf0002" }).success,
    ).toBe(true);
    expect(
      toggleLessonProgressSchema.safeParse({ lessonId: "../bad id" }).success,
    ).toBe(false);

    expect(
      syncLessonsSchema.safeParse({ lessonIds: ["lesson-1", "lesson_2"] }).success,
    ).toBe(true);
    expect(
      syncLessonsSchema.safeParse({ lessonIds: ["bad/id"] }).success,
    ).toBe(false);

    expect(
      getSubjectsGroupedByLessonIdsSchema.safeParse({ lessonIds: ["l-1"] }).success,
    ).toBe(true);
    expect(
      getSubjectsGroupedByLessonIdsSchema.safeParse({ lessonIds: ["l 1"] }).success,
    ).toBe(false);
  });

  it("validates toggle and sync mutation output payloads", () => {
    expect(
      toggleLessonProgressOutputSchema.safeParse({
        lessonId: "lesson-1",
        subjectId: "sub-1",
        completed: true,
        completedCount: 3,
        lastLessonId: "lesson-1",
      }).success,
    ).toBe(true);

    expect(
      toggleLessonProgressOutputSchema.safeParse({
        lessonId: "lesson-1",
        subjectId: "sub-1",
        completed: true,
        completedCount: -1,
        lastLessonId: null,
      }).success,
    ).toBe(false);

    expect(syncLessonsOutputSchema.safeParse({ syncedCount: 2 }).success).toBe(
      true,
    );
    expect(syncLessonsOutputSchema.safeParse({ syncedCount: 1.5 }).success).toBe(
      false,
    );
  });
});

describe("RSC-to-Client slim projections", () => {
  it("projects CourseTrackCardItem without nested semester payloads", () => {
    const item = toCourseTrackCardItem(sampleCourse);
    expect(item).toEqual({
      id: "course-1",
      slug: "ciencia-da-computacao",
      name: "Ciência da Computação",
      alternativeName: "Computação",
      subjectsCount: 2,
    });
  });

  it("projects StudyHubCourseItem and computes progress accurately", () => {
    const item = toStudyHubCourseItem(sampleCourse);
    expect(item).toEqual({
      id: "course-1",
      slug: "ciencia-da-computacao",
      name: "Ciência da Computação",
      semestersCount: 1,
      subjectsCount: 2,
      lessonsCount: 20,
      totalDurationSeconds: 7200,
      booksCount: 1,
      subjects: [
        { id: "sub-1", lessons: 10 },
        { id: "sub-2", lessons: 10 },
      ],
    });

    const metrics = computeStudyHubCourseProgress(item, (subjectId, total) => ({
      completed: subjectId === "sub-1" ? 5 : 0,
      total: total ?? 0,
      percentage: subjectId === "sub-1" ? 50 : 0,
      completedIds: [],
    }));

    expect(metrics).toEqual({
      completedLessons: 5,
      totalLessons: 20,
      percentage: 25,
    });
  });

  it("derives subject origin label, action href, and artwork consistently", () => {
    const standaloneSubject = sampleCourse.semesters[0]!.subjects[0]!;
    expect(getSubjectOriginLabel(standaloneSubject)).toBe("Curso livre");
    expect(getSubjectActionHref(standaloneSubject, "lesson-9")).toBe(
      "/aulas/lesson-9",
    );
    expect(getSubjectActionHref(standaloneSubject, null)).toBe(
      "/aulas/lesson-1",
    );
    expect(
      getSubjectActionHref({ slug: "algoritmos", firstLessonId: null }),
    ).toBe("/cursos/algoritmos");

    expect(
      getSubjectOriginLabel({
        tracks: [
          {
            number: 1,
            course: {
              slug: "ciencia-da-computacao",
              name: "Ciência da Computação",
              alternativeName: "Computação",
            },
            semester: { id: "sem-1", number: 1 },
          },
        ],
      }),
    ).toBe("Computação");

    const artwork = getSubjectArtwork(standaloneSubject);
    expect(artwork.motif).toBeTruthy();
    expect(artwork.domain).toBeTruthy();
  });
});
