"use client";

import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { Input } from "@/shared/components/ui/input";
import { routes } from "@/shared/lib/routes";
import { cn } from "@/shared/lib/utils";
import {
  BookOpen,
  FileText,
  FlaskConical,
  Layers,
  PlayCircle,
  Search,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

export interface StudySearchItem {
  id: string;
  title: string;
  subtitle: string;
  kind: "module" | "lesson" | "lab" | "document" | "book";
  href: string;
  external?: boolean;
}

interface QuickStudySearchProps {
  items: StudySearchItem[];
  placeholder?: string;
  className?: string;
}

const KIND_META = {
  module: {
    label: "Módulo",
    Icon: Layers,
    iconClass: "text-violet-300",
  },
  lesson: {
    label: "Aula",
    Icon: PlayCircle,
    iconClass: "text-emerald-300",
  },
  lab: {
    label: "Lab prático",
    Icon: FlaskConical,
    iconClass: "text-lime-300",
  },
  document: {
    label: "Documento",
    Icon: FileText,
    iconClass: "text-sky-300",
  },
  book: {
    label: "Livro",
    Icon: BookOpen,
    iconClass: "text-amber-300",
  },
} as const;

const normalizeSearchText = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

export const QuickStudySearch = ({
  items,
  placeholder = "Buscar aulas e recursos",
  className,
}: QuickStudySearchProps) => {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((prev) => !prev);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const filteredItems = useMemo(() => {
    const needle = normalizeSearchText(query.trim());
    if (!needle) {
      return items.slice(0, 14);
    }

    return items
      .filter((item) =>
        normalizeSearchText(`${item.title} ${item.subtitle}`).includes(needle),
      )
      .slice(0, 20);
  }, [items, query]);

  const handleSelect = (item: StudySearchItem) => {
    setOpen(false);
    setQuery("");
    if (item.external) {
      window.open(item.href, "_blank", "noopener,noreferrer");
      return;
    }
    router.push(item.href || routes.myCourse());
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          "inline-flex h-10 w-full cursor-pointer items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-900/80 px-3.5 text-xs text-zinc-400 transition-colors hover:border-zinc-700 hover:bg-zinc-900 hover:text-zinc-200 sm:w-64",
          className,
        )}
      >
        <span className="inline-flex items-center gap-2 truncate">
          <Search className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
          <span className="truncate">{placeholder}</span>
        </span>
        <kbd className="shrink-0 rounded-md border border-zinc-700/80 bg-zinc-950 px-1.5 py-0.5 font-mono text-[10px] font-medium text-zinc-400">
          Ctrl K
        </kbd>
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-xl gap-0 overflow-hidden border-zinc-800 bg-zinc-950 p-0 text-zinc-100 shadow-2xl">
          <DialogTitle className="sr-only">
            Buscar módulos, aulas, labs, documentos e livros
          </DialogTitle>

          <div className="flex items-center gap-2.5 border-b border-zinc-800 px-4 py-3">
            <Search className="h-4 w-4 shrink-0 text-zinc-400" />
            <Input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Pesquisar módulos, aulas, documentos, labs ou livros..."
              className="h-8 border-0 bg-transparent px-0 text-sm text-zinc-100 shadow-none focus-visible:ring-0"
            />
          </div>

          <div className="max-h-96 overflow-y-auto p-2">
            {filteredItems.length === 0 ? (
              <div className="px-4 py-10 text-center text-sm text-zinc-400">
                Nenhum conteúdo encontrado para &ldquo;{query}&rdquo;.
              </div>
            ) : (
              <ul className="space-y-1">
                {filteredItems.map((item) => {
                  const meta = KIND_META[item.kind];
                  const Icon = meta.Icon;

                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => handleSelect(item)}
                        className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-zinc-900"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900/90">
                            <Icon className={cn("h-4 w-4", meta.iconClass)} />
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-zinc-100">
                              {item.title}
                            </p>
                            <p className="truncate text-xs text-zinc-400">
                              {item.subtitle}
                            </p>
                          </div>
                        </div>

                        <span className="shrink-0 rounded-md border border-zinc-800 bg-zinc-900 px-2 py-0.5 text-[11px] font-medium text-zinc-400">
                          {meta.label}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default QuickStudySearch;
