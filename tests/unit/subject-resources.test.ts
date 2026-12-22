import { getCourseVisualTheme } from "@/features/courses/components/catalog/course-theme";
import {
  aggregateCourseResources,
  getLessonFormatDescriptor,
  getSubjectResourceBundle,
} from "@/features/learning/lib/subject-resources";
import { Course } from "@/shared/types/course/course.interface";
import { Subject } from "@/shared/types/course/subject.interface";
import { describe, expect, it } from "vitest";

const sampleAISubject: Subject = {
  id: "sub-llm",
  slug: "fundamentos-de-modelos-e-llms",
  name: "Fundamentos de Modelos e LLMs",
  description: null,
  category: "Inteligência Artificial",
  number: 1,
  lessons: 5,
  lessonsDurationSeconds: 6440,
  firstLessonId: "l-1",
  books: [
    {
      id: "b-extra",
      name: "Lista complementar de papers",
      url: "https://example.com/papers",
    },
  ],
  prerequisites: [],
  tracks: [
    {
      number: 4,
      course: {
        slug: "inteligencia-artificial",
        name: "Inteligência Artificial",
        alternativeName: "Engenharia de IA",
      },
      semester: { id: "sem-ai-3", number: 3 },
    },
  ],
};

const sampleMathSubject: Subject = {
  id: "sub-topo",
  slug: "introducao-a-topologia-geral",
  name: "Introdução a Topologia Geral",
  description: null,
  category: "Matemática",
  number: 2,
  lessons: 18,
  lessonsDurationSeconds: 21600,
  firstLessonId: "l-topo-1",
  books: [],
  prerequisites: [
    { id: "sub-an", slug: "analise-na-reta", name: "Análise na Reta", number: 1 },
  ],
  tracks: [
    {
      number: 2,
      course: {
        slug: "matematica",
        name: "Matemática",
        alternativeName: null,
      },
      semester: { id: "sem-math-5", number: 5 },
    },
  ],
};

describe("multimodal learning resources & integrated AI track", () => {
  it("resolves curated multimodal bundles and merges database books without duplicates", () => {
    const bundle = getSubjectResourceBundle(sampleAISubject);

    expect(bundle.accentDomain).toBe("ia");
    expect(bundle.documents.length).toBeGreaterThanOrEqual(2);
    expect(bundle.labs.length).toBeGreaterThanOrEqual(2);
    expect(bundle.questions.length).toBeGreaterThanOrEqual(3);
    expect(bundle.discussions.length).toBeGreaterThanOrEqual(1);
    expect(
      bundle.curatedBooks.some((b) => b.url === "https://example.com/papers"),
    ).toBe(true);

    const lesson1Format = getLessonFormatDescriptor(bundle, 1, 5);
    expect(lesson1Format.hasLab).toBe(true);
    expect(lesson1Format.hasDocument).toBe(true);
    expect(lesson1Format.hasQuestions).toBe(true);
  });

  it("synthesizes domain-aware documents, labs, questions, books, and discussions for any catalog subject", () => {
    const mathBundle = getSubjectResourceBundle(sampleMathSubject);

    expect(mathBundle.accentDomain).toBe("matematica");
    expect(mathBundle.documents).toHaveLength(1);
    expect(mathBundle.labs).toHaveLength(1);
    expect(mathBundle.questions).toHaveLength(2);
    expect(mathBundle.curatedBooks.length).toBeGreaterThanOrEqual(1);
    expect(mathBundle.discussions).toHaveLength(1);
  });

  it("aggregates multimodal resources across an integrated course and resolves course themes", () => {
    const aiTheme = getCourseVisualTheme("inteligencia-artificial");
    expect(aiTheme.domain).toBe("ia");

    const course: Course = {
      id: "c-ai",
      slug: "inteligencia-artificial",
      name: "Inteligência Artificial",
      alternativeName: "Engenharia de IA",
      description: "Formação integrada.",
      semesters: [
        {
          id: "s-1",
          number: 1,
          subjectsDurationSeconds: 28040,
          subjects: [sampleAISubject, sampleMathSubject],
        },
      ],
    };

    const aggregated = aggregateCourseResources(course);
    expect(aggregated.subjects).toHaveLength(2);
    expect(aggregated.allLabs.length).toBeGreaterThanOrEqual(3);
    expect(aggregated.allDocuments.length).toBeGreaterThanOrEqual(3);
    expect(aggregated.allQuestions.length).toBeGreaterThanOrEqual(5);
    expect(aggregated.allBooks.length).toBeGreaterThanOrEqual(4);
    expect(aggregated.allDiscussions.length).toBeGreaterThanOrEqual(2);
  });
});
