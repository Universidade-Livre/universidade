import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import {
  toSubjectFromModel,
  toUserSubjectProgressEntries,
} from "@/server/mappers/subject.mapper";
import { SubjectModel } from "@/server/models/subject.model";

const sampleSubjectModel: SubjectModel = {
  id: "subj-1",
  slug: "algoritmos",
  name: "Algoritmos",
  description: null,
  category: "Computação",
  number: 1,
  lessonsCount: 3,
  lessonsDurationSeconds: 900,
  firstLessonId: "l1",
  books: [{ id: "b1", name: "CLRS", url: "https://example.com/clrs" }],
  prerequisites: [
    { id: "subj-0", slug: "introducao", name: "Introdução", number: 0 },
    { id: "subj-0", slug: "introducao", name: "Introdução", number: 0 },
    { id: "subj-1", slug: "algoritmos", name: "Algoritmos", number: 1 },
  ],
  tracks: [
    {
      number: 1,
      semester: {
        id: "sem-1",
        number: 1,
        course: {
          slug: "ciencia-da-computacao",
          name: "Ciência da Computação",
          alternativeName: "Computação",
        },
      },
    },
  ],
};

describe("subject mapper", () => {
  it("maps SubjectModel with denormalized metrics, slug, tracks, and deduplicated prerequisites", () => {
    const mapped = toSubjectFromModel(sampleSubjectModel);

    expect(mapped.slug).toBe("algoritmos");
    expect(mapped.category).toBe("Computação");
    expect(mapped.lessons).toBe(3);
    expect(mapped.lessonsDurationSeconds).toBe(900);
    expect(mapped.firstLessonId).toBe("l1");
    expect(mapped.prerequisites).toEqual([
      { id: "subj-0", slug: "introducao", name: "Introdução", number: 0 },
    ]);
    expect(mapped.books).toEqual([
      { id: "b1", name: "CLRS", url: "https://example.com/clrs" },
    ]);
    expect(mapped.tracks).toHaveLength(1);
    expect(mapped.tracks[0]?.course.slug).toBe("ciencia-da-computacao");
  });

  it("supports standalone free courses without curriculum tracks and shared multi-track subjects", () => {
    const standalone = toSubjectFromModel({
      ...sampleSubjectModel,
      id: "subj-web",
      slug: "programacao-web",
      name: "Programação Web",
      tracks: [],
    });

    expect(standalone.tracks).toEqual([]);
    expect(standalone.firstLessonId).toBe("l1");

    const shared = toSubjectFromModel({
      ...sampleSubjectModel,
      id: "subj-grafos",
      slug: "teoria-dos-grafos",
      name: "Teoria dos Grafos",
      tracks: [
        ...sampleSubjectModel.tracks,
        {
          number: 4,
          semester: {
            id: "sem-math-5",
            number: 5,
            course: {
              slug: "matematica",
              name: "Matemática",
              alternativeName: null,
            },
          },
        },
      ],
    });

    expect(shared.tracks).toHaveLength(2);
    expect(shared.tracks.map((t) => t.course.slug)).toEqual([
      "ciencia-da-computacao",
      "matematica",
    ]);
  });

  it("maps user subject progress entries preserving lastLessonId", () => {
    const entries = toUserSubjectProgressEntries(
      [sampleSubjectModel],
      new Map([["subj-1", ["l1", "l3"]]]),
      new Map([["subj-1", "l3"]]),
    );

    expect(entries).toHaveLength(1);
    expect(entries[0]?.lessonIds).toEqual(["l1", "l3"]);
    expect(entries[0]?.lastLessonId).toBe("l3");
    expect(entries[0]?.subject.id).toBe("subj-1");
  });
});
