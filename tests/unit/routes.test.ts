import { routes } from "@/shared/lib/routes";
import { describe, expect, it } from "vitest";

describe("routes", () => {
  it("builds static and dynamic course routes consistently", () => {
    expect(routes.home()).toBe("/");
    expect(routes.login()).toBe("/login");
    expect(routes.signUp()).toBe("/sign-up");
    expect(routes.curriculum()).toBe("/grade-curricular");
    expect(routes.curriculum("ciencia-da-computacao")).toBe(
      "/grade-curricular/ciencia-da-computacao",
    );
    expect(routes.coursesExample()).toBe("/cursos-exemplo");
    expect(routes.myCourse()).toBe("/meu-curso");
    expect(routes.myCourse("matematica")).toBe("/meu-curso/matematica");
    expect(routes.myCourseSemester("matematica", 2)).toBe(
      "/meu-curso/matematica/etapas/2",
    );
    expect(routes.myCourseSubject("matematica", 2, 3)).toBe(
      "/meu-curso/matematica/etapas/2/disciplinas/3",
    );
    expect(routes.myCourseLesson("matematica", 2, 3, 5)).toBe(
      "/meu-curso/matematica/etapas/2/disciplinas/3/aulas/5",
    );
  });
});
