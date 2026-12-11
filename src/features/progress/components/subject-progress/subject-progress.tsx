import LessonStudyView from "@/features/progress/components/subject-progress/lesson-progress/lesson-study-view";
import { Course } from "@/shared/types/course/course.interface";
import { Lesson } from "@/shared/types/course/lesson.interface";
import { Subject } from "@/shared/types/course/subject.interface";

interface SubjectProgressProps {
  course: Course;
  subject: Subject;
  currentLesson: Lesson;
  lessons: Lesson[];
}

export const SubjectProgress = ({
  course,
  subject,
  currentLesson,
  lessons,
}: SubjectProgressProps) => {
  return (
    <LessonStudyView
      course={course}
      subject={subject}
      lessons={lessons}
      currentLesson={currentLesson}
    />
  );
};

export default SubjectProgress;
