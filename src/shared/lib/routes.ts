export const routes = {
  home: () => "/",
  login: () => "/login",
  signUp: () => "/sign-up",
  design: () => "/design",
  curriculum: (courseSlug?: string) =>
    courseSlug ? `/grade-curricular/${courseSlug}` : "/grade-curricular",
  coursesExample: () => "/cursos-exemplo",
  myCourse: (courseSlug?: string, semesterNumber?: number) => {
    if (!courseSlug) {
      return "/meu-curso";
    }
    return semesterNumber !== undefined
      ? `/meu-curso/${courseSlug}?etapa=${semesterNumber}`
      : `/meu-curso/${courseSlug}`;
  },
  subjects: () => "/cursos",
  subject: (subjectSlugOrId: string) => `/cursos/${subjectSlugOrId}`,
  lesson: (lessonId: string) => `/aulas/${lessonId}`,
} as const;

export const isStudyWorkspacePath = (pathname: string): boolean =>
  pathname.startsWith("/meu-curso/") || pathname.startsWith("/aulas/");
