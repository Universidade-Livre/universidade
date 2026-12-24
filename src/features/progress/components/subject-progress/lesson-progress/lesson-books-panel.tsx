import { EmptyState } from "@/shared/components/ui/empty-state";
import { SubjectBook } from "@/shared/types/course/subject-book.interface";
import { BookOpen, ExternalLink } from "lucide-react";

interface LessonBooksPanelProps {
  books: SubjectBook[];
}

export const LessonBooksPanel = ({ books }: LessonBooksPanelProps) => {
  if (books.length === 0) {
    return (
      <EmptyState
        icon={<BookOpen />}
        title="Nenhum livro indicado para esta disciplina"
        description="Acompanhe as videoaulas acima e registre seus resumos na aba Anotações."
      />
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
          className="group flex items-start justify-between gap-3 rounded-xl border border-border-subtle bg-card p-4 transition-colors hover:border-ubl-blue/50 hover:bg-muted"
        >
          <div className="flex min-w-0 items-start gap-3">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-ubl-blue-text">
              <BookOpen className="h-4 w-4" />
            </div>
            <div className="min-w-0 space-y-1">
              <p className="text-sm font-medium leading-snug text-foreground">
                {book.name}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {book.url.replace(/^https?:\/\//, "")}
              </p>
            </div>
          </div>
          <ExternalLink className="mt-1 h-4 w-4 shrink-0 text-muted-foreground transition-colors group-hover:text-ubl-blue-text" />
        </a>
      ))}
    </div>
  );
};

export default LessonBooksPanel;
