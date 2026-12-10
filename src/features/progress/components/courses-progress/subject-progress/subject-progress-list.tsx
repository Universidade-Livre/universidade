"use client";

import SubjectProgressCard from "@/features/progress/components/courses-progress/subject-progress/subject-progress-card";
import useUserSubjectLessonProgress from "@/features/progress/hooks/use-user-subject-lesson-progress";
import { Subject } from "@/shared/types/course/subject.interface";

interface SubjectProgressListProps {
  subjects: Subject[];
}

export const SubjectProgressList = ({ subjects }: SubjectProgressListProps) => {
  const { getSubjectLessonProgress } = useUserSubjectLessonProgress();

  return (
    <div className="grid grid-cols-1 gap-3">
      {subjects.map((subject) => (
        <SubjectProgressCard
          key={subject.id}
          subject={subject}
          subjectProgress={getSubjectLessonProgress(subject.id, subject.lessons)}
        />
      ))}
    </div>
  );
};

export default SubjectProgressList;
