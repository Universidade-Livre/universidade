import { isStudyWorkspacePath, routes } from "@/shared/lib/routes";
import { describe, expect, it } from "vitest";

describe("routes", () => {
  it("builds static, track, and decoupled subject/lesson routes consistently", () => {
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
    expect(routes.myCourse("matematica", 2)).toBe(
      "/meu-curso/matematica?etapa=2",
    );
    expect(routes.subjects()).toBe("/disciplinas");
    expect(routes.subject("teoria-dos-grafos")).toBe(
      "/disciplinas/teoria-dos-grafos",
    );
    expect(routes.lesson("lesson-xyz")).toBe("/aulas/lesson-xyz");
  });

  it("identifies study workspace paths across courses and lessons", () => {
    expect(isStudyWorkspacePath("/")).toBe(false);
    expect(isStudyWorkspacePath("/meu-curso")).toBe(false);
    expect(isStudyWorkspacePath("/disciplinas")).toBe(false);
    expect(isStudyWorkspacePath("/disciplinas/subj-abc")).toBe(false);
    expect(isStudyWorkspacePath("/meu-curso/matematica")).toBe(true);
    expect(isStudyWorkspacePath("/aulas/lesson-xyz")).toBe(true);
  });
});
