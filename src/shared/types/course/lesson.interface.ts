export interface Lesson {
  id: string;
  subjectId: string;
  number: number;
  name: string;
  durationSeconds: number | null;
  embedUrl: string;
}
