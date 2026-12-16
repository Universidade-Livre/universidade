import { Subject } from "@/shared/types/course/subject.interface";

export interface Semester {
  id: string;
  number: number;
  subjects: Subject[];
  subjectsDurationSeconds: number;
}
