import "server-only";

export interface LessonModel {
  id: string;
  subjectId: string;
  number: number;
  name: string;
  durationSeconds: number | null;
  embedUrl: string;
}
