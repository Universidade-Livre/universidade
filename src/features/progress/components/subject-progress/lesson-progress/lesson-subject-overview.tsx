import { routes } from "@/shared/lib/routes";
import { Subject } from "@/shared/types/course/subject.interface";
import Link from "next/link";

interface LessonSubjectOverviewProps {
  subject: Subject;
}

export const LessonSubjectOverview = ({
  subject,
}: LessonSubjectOverviewProps) => {
  return (
    <div className="space-y-4">
      {subject.tracks.length > 0 ? (
        <div className="rounded-xl border border-zinc-800 bg-card p-4">
          <h4 className="text-xs font-semibold text-zinc-300">
            Trilhas que recomendam este curso
          </h4>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {subject.tracks.map((track) => (
              <Link
                key={`${track.course.slug}-${track.semester.id}`}
                href={routes.myCourse(track.course.slug, track.semester.number)}
                prefetch={false}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:border-blue-400/50 hover:text-white"
              >
                <span>{track.course.alternativeName || track.course.name}</span>
                <span className="text-[11px] text-zinc-400">
                  {`Etapa ${track.semester.number}`}
                </span>
              </Link>
            ))}
          </div>
        </div>
      ) : null}

      <div className="rounded-xl border border-zinc-800 bg-card p-4">
        <h4 className="text-xs font-semibold text-zinc-300">
          Pré-requisitos recomendados (opcionais)
        </h4>
        {subject.prerequisites.length === 0 ? (
          <p className="mt-2 text-xs text-zinc-400">
            Curso livre sem pré-requisitos recomendados — comece direto pelas
            aulas.
          </p>
        ) : (
          <>
            <p className="mt-1 text-xs text-zinc-400">
              Você pode assistir às aulas livremente; estes cursos apenas ajudam
              a construir base caso queira revisar antes:
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {subject.prerequisites.map((prereq) => (
                <Link
                  key={prereq.id}
                  href={routes.subject(prereq.slug)}
                  prefetch={false}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:border-blue-400/50 hover:text-white"
                >
                  <span>{prereq.name}</span>
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default LessonSubjectOverview;
