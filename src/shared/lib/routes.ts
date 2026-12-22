export const routes = {
  home: () => "/",
  login: () => "/login",
  signUp: () => "/sign-up",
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
  coursePractice: (courseSlug: string) => `/meu-curso/${courseSlug}/pratica`,
  courseLibrary: (courseSlug: string) => `/meu-curso/${courseSlug}/biblioteca`,
  courseCommunity: (courseSlug: string) =>
    `/meu-curso/${courseSlug}/comunidade`,
  subject: (subjectSlugOrId: string) => `/disciplinas/${subjectSlugOrId}`,
  subjectReadings: (subjectSlugOrId: string) =>
    `/disciplinas/${subjectSlugOrId}/leituras`,
  subjectLabs: (subjectSlugOrId: string) =>
    `/disciplinas/${subjectSlugOrId}/labs`,
  subjectQuestions: (subjectSlugOrId: string) =>
    `/disciplinas/${subjectSlugOrId}/questoes`,
  subjectBooks: (subjectSlugOrId: string) =>
    `/disciplinas/${subjectSlugOrId}/bibliografia`,
  subjectCommunity: (subjectSlugOrId: string) =>
    `/disciplinas/${subjectSlugOrId}/comunidade`,
  lesson: (lessonId: string) => `/aulas/${lessonId}`,
} as const;

export const isStudyWorkspacePath = (pathname: string): boolean =>
  pathname.startsWith("/meu-curso/") ||
  pathname.startsWith("/disciplinas/") ||
  pathname.startsWith("/aulas/");
