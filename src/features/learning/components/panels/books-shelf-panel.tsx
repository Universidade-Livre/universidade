import { routes } from "@/shared/lib/routes";
import { CuratedBookRecommendation } from "@/shared/types/learning/learning-resources.interface";
import { BookOpen, ExternalLink } from "lucide-react";
import Link from "next/link";

interface BookShelfEntry {
  book: CuratedBookRecommendation;
  subjectName?: string;
  subjectSlug?: string;
}

interface BooksShelfPanelProps {
  entries: BookShelfEntry[];
}

export const BooksShelfPanel = ({ entries }: BooksShelfPanelProps) => {
  if (entries.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-zinc-800 bg-zinc-950/60 p-10 text-center">
        <BookOpen className="mx-auto mb-2.5 h-5 w-5 text-zinc-500" />
        <p className="text-sm font-medium text-zinc-200">
          Nenhuma obra recomendada disponível
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {entries.map(({ book, subjectName, subjectSlug }) => (
        <article
          key={`${subjectSlug ?? "subj"}-${book.id}`}
          className="flex flex-col justify-between gap-4 rounded-xl border border-zinc-800/90 bg-zinc-900/40 p-5 transition-colors hover:border-zinc-700"
        >
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md border border-zinc-800 bg-zinc-950 px-2 py-0.5 font-medium text-zinc-300">
                  {book.level}
                </span>
                {book.isOpenAccess && (
                  <span className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-medium text-emerald-300">
                    Acesso aberto
                  </span>
                )}
              </div>

              {subjectName && subjectSlug && (
                <Link
                  href={routes.subject(subjectSlug)}
                  prefetch={false}
                  className="text-zinc-400 underline-offset-4 hover:text-zinc-100 hover:underline"
                >
                  {subjectName}
                </Link>
              )}
            </div>

            <div>
              <h3 className="text-base font-semibold leading-snug text-zinc-50">
                {book.title}
              </h3>
              <p className="mt-0.5 text-xs text-zinc-400">{book.authors}</p>
            </div>

            <p className="text-sm leading-relaxed text-zinc-300">
              {book.whyRead}
            </p>

            <p className="rounded-lg border border-zinc-800/80 bg-zinc-950/70 px-3 py-2 text-xs text-zinc-400">
              <span className="font-medium text-zinc-200">Capítulos em foco: </span>
              <span>{book.focusChapters}</span>
            </p>
          </div>

          <div className="flex items-center justify-between border-t border-zinc-800/80 pt-3">
            <a
              href={book.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-200 transition-colors hover:text-white"
            >
              <BookOpen className="h-3.5 w-3.5 text-zinc-400" />
              <span>Consultar referência</span>
              <ExternalLink className="h-3 w-3 text-zinc-400" />
            </a>
          </div>
        </article>
      ))}
    </div>
  );
};

export default BooksShelfPanel;
