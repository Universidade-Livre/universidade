import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import {
  toSubjectFromModel,
  toSubjectsGroupedByLessonIds,
} from "@/server/mappers/subject.mapper";
import { SubjectModel } from "@/server/models/subject.model";

const sampleSubjectModel: SubjectModel = {
  id: "subj-1",
  name: "Algoritmos",
  number: 1,
  lessons: [
    { id: "l1", durationSeconds: 600 },
    { id: "l2", durationSeconds: null },
    { id: "l3", durationSeconds: 300 },
  ],
  books: [{ id: "b1", name: "CLRS", url: "https://example.com/clrs" }],
  dependents: [
    { prerequisite: { id: "subj-0", name: "Introdução", number: 0 } },
    { prerequisite: { id: "subj-0", name: "Introdução", number: 0 } },
    { prerequisite: { id: "subj-1", name: "Algoritmos", number: 1 } },
  ],
  semester: {
    id: "sem-1",
    number: 1,
    course: {
      slug: "ciencia-da-computacao",
      name: "Ciência da Computação",
      alternativeName: "Computação",
    },
  },
};

describe("subject mapper", () => {
  it("maps SubjectModel with summed duration and deduplicated non-self prerequisites", () => {
    const mapped = toSubjectFromModel(sampleSubjectModel);

    expect(mapped.lessons).toBe(3);
    expect(mapped.lessonsDurationSeconds).toBe(900);
    expect(mapped.prerequisites).toEqual([
      { id: "subj-0", name: "Introdução", number: 0 },
    ]);
    expect(mapped.books).toEqual([
      { id: "b1", name: "CLRS", url: "https://example.com/clrs" },
    ]);
  });

  it("groups subjects by completed lesson IDs using Set lookup", () => {
    const grouped = toSubjectsGroupedByLessonIds(
      [sampleSubjectModel],
      new Set(["l1", "l3", "other-lesson"]),
    );

    expect(grouped).toHaveLength(1);
    expect(grouped[0]?.[0]).toEqual(["l1", "l3"]);
    expect(grouped[0]?.[1].id).toBe("subj-1");
  });
});
