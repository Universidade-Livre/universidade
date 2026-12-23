import { SubjectBook } from "@/shared/types/course/subject-book.interface";
import { BookOpen, ExternalLink } from "lucide-react";

interface LessonBooksPanelProps {
  books: SubjectBook[];
}

export const LessonBooksPanel = ({ books }: LessonBooksPanelProps) => {
  if (books.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-zinc-800 bg-card px-5 py-8 text-center">
        <BookOpen className="mx-auto mb-2.5 h-6 w-6 text-zinc-500" />
        <p className="text-sm font-medium text-zinc-200">
          Nenhum livro indicado para esta disciplina
        </p>
        <p className="mt-1 text-xs text-zinc-400">
          Acompanhe as videoaulas acima e registre seus resumos na aba Anotações.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {books.map((book) => (
        <a
          key={book.id}
          href={book.url}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-start justify-between gap-3 rounded-xl border border-zinc-800 bg-card p-4 transition-colors hover:border-blue-400/50 hover:bg-zinc-900"
        >
          <div className="flex min-w-0 items-start gap-3">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-blue-400">
              <BookOpen className="h-4 w-4" />
            </div>
            <div className="min-w-0 space-y-1">
              <p className="text-sm font-medium leading-snug text-zinc-100 group-hover:text-white">
                {book.name}
              </p>
              <p className="truncate text-xs text-zinc-400">
                {book.url.replace(/^https?:\/\//, "")}
              </p>
            </div>
          </div>
          <ExternalLink className="mt-1 h-4 w-4 shrink-0 text-zinc-400 transition-colors group-hover:text-blue-400" />
        </a>
      ))}
    </div>
  );
};

export default LessonBooksPanel;
