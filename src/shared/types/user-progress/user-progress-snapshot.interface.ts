import { UserSubjectProgressEntry } from "@/shared/types/user-progress/user-subject-progress-entry.interface";

export interface UserProgressSnapshot {
  lessons: string[];
  subjectEntries: UserSubjectProgressEntry[];
}
