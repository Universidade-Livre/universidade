export const routes = {
  home: () => "/",
  login: () => "/login",
  signUp: () => "/sign-up",
  curriculum: (courseSlug?: string) =>
    courseSlug ? `/grade-curricular/${courseSlug}` : "/grade-curricular",
  coursesExample: () => "/cursos-exemplo",
  myCourse: (courseSlug?: string) =>
    courseSlug ? `/meu-curso/${courseSlug}` : "/meu-curso",
  myCourseSemester: (courseSlug: string, semesterNumber: number) =>
    `/meu-curso/${courseSlug}/etapas/${semesterNumber}`,
  myCourseSubject: (
    courseSlug: string,
    semesterNumber: number,
    subjectNumber: number,
  ) =>
    `/meu-curso/${courseSlug}/etapas/${semesterNumber}/disciplinas/${subjectNumber}`,
  myCourseLesson: (
    courseSlug: string,
    semesterNumber: number,
    subjectNumber: number,
    lessonNumber: number,
  ) =>
    `/meu-curso/${courseSlug}/etapas/${semesterNumber}/disciplinas/${subjectNumber}/aulas/${lessonNumber}`,
} as const;
