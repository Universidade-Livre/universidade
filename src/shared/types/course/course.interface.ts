import { Semester } from "@/shared/types/course/semester.interface";

export interface Course {
  id: string;
  slug: string;
  name: string;
  alternativeName: string | null;
  description: string | null;
  semesters: Semester[];
}
