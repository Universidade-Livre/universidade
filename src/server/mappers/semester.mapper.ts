import "server-only";

import { toSubjectFromModel } from "@/server/mappers/subject.mapper";
import { SemesterModel } from "@/server/models/semester.model";
import { Semester } from "@/shared/types/course/semester.interface";

export function toSemesterFromModel(semester: SemesterModel): Semester {
  const subjects = semester.subjects.map(toSubjectFromModel);

  return {
    id: semester.id,
    number: semester.number,
    subjects,
    subjectsDurationSeconds: subjects.reduce(
      (accumulator, subject) => accumulator + subject.lessonsDurationSeconds,
      0,
    ),
  };
}
