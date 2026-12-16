import LessonStudyView from "@/features/progress/components/subject-progress/lesson-progress/lesson-study-view";
import { Lesson } from "@/shared/types/course/lesson.interface";
import { Subject } from "@/shared/types/course/subject.interface";

interface SubjectProgressProps {
  subject: Subject;
  currentLesson: Lesson;
  lessons: Lesson[];
}

export const SubjectProgress = ({
  subject,
  currentLesson,
  lessons,
}: SubjectProgressProps) => {
  return (
    <LessonStudyView
      subject={subject}
      lessons={lessons}
      currentLesson={currentLesson}
    />
  );
};

export default SubjectProgress;
