import { Subject } from "@/shared/types/course/subject.interface";

export interface UserSubjectProgressEntry {
  lessonIds: string[];
  subject: Subject;
  lastLessonId: string | null;
}
