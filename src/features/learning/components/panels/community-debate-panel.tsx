"use client";

import {
  addCommunityReply,
  createCommunityThread,
  toggleThreadUpvote,
  useLearningActivity,
} from "@/features/learning/stores/learning-activity-store";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { authClient } from "@/shared/lib/auth-client";
import { routes } from "@/shared/lib/routes";
import { cn } from "@/shared/lib/utils";
import {
  CommunityDebateThread,
  DebateCategory,
} from "@/shared/types/learning/learning-resources.interface";
import {
  ArrowUp,
  MessageSquare,
  MessagesSquare,
  Plus,
  Send,
} from "lucide-react";
import Link from "next/link";
import { FormEvent, useMemo, useState } from "react";

interface DebateThreadEntry {
  thread: CommunityDebateThread;
  subjectName?: string;
}

interface CommunityDebatePanelProps {
  entries: DebateThreadEntry[];
  defaultSubjectSlug?: string;
  subjectOptions?: Array<{ slug: string; name: string }>;
}

const CATEGORIES: readonly DebateCategory[] = [
  "Debate Conceitual",
  "Dúvida Técnica",
  "Projeto Prático",
  "Grupo de Estudo",
];

export const CommunityDebatePanel = ({
  entries,
  defaultSubjectSlug,
  subjectOptions,
}: CommunityDebatePanelProps) => {
  const { data: session } = authClient.useSession();
  const currentUserName = session?.user?.name?.trim() || "Estudante UBL";

  const { upvotedThreadIds, customThreads, customRepliesByThreadId } =
    useLearningActivity();

  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [prompt, setPrompt] = useState("");
  const [category, setCategory] = useState<DebateCategory>("Debate Conceitual");
  const [targetSlug, setTargetSlug] = useState(
    defaultSubjectSlug ?? subjectOptions?.[0]?.slug ?? "geral",
  );
  const [expandedThreadId, setExpandedThreadId] = useState<string | null>(null);
  const [replyDraft, setReplyDraft] = useState("");

  const upvotedSet = useMemo(
    () => new Set(upvotedThreadIds),
    [upvotedThreadIds],
  );

  const subjectNameBySlug = useMemo(() => {
    const map = new Map<string, string>();
    for (const opt of subjectOptions ?? []) {
      map.set(opt.slug, opt.name);
    }
    for (const entry of entries) {
      if (entry.subjectName) {
        map.set(entry.thread.subjectSlug, entry.subjectName);
      }
    }
    return map;
  }, [entries, subjectOptions]);

  const combinedEntries = useMemo(() => {
    const allowedSlugs = defaultSubjectSlug
      ? new Set([defaultSubjectSlug])
      : subjectOptions
        ? new Set(subjectOptions.map((s) => s.slug))
        : null;

    const matchingCustom: DebateThreadEntry[] = customThreads
      .filter((t) => !allowedSlugs || allowedSlugs.has(t.subjectSlug))
      .map((t) => ({
        thread: t,
        subjectName: subjectNameBySlug.get(t.subjectSlug),
      }));

    return [...matchingCustom, ...entries];
  }, [
    customThreads,
    defaultSubjectSlug,
    entries,
    subjectNameBySlug,
    subjectOptions,
  ]);

  const handleCreateThread = (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim() || !prompt.trim()) {
      return;
    }

    createCommunityThread({
      subjectSlug: defaultSubjectSlug ?? targetSlug,
      title,
      category,
      authorName: currentUserName,
      prompt,
      tags: ["comunidade-ubl"],
    });

    setTitle("");
    setPrompt("");
    setIsComposerOpen(false);
  };

  const handleReplySubmit = (threadId: string) => {
    if (!replyDraft.trim()) {
      return;
    }
    addCommunityReply(threadId, currentUserName, replyDraft);
    setReplyDraft("");
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 rounded-xl border border-zinc-800/90 bg-zinc-900/40 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h3 className="text-base font-semibold text-zinc-50">
            Fórum acadêmico e grupos de estudo
          </h3>
          <p className="text-xs leading-relaxed text-zinc-400 sm:text-sm">
            Debata demonstrações, dúvidas de laboratório e bibliografias com outros estudantes da UBL.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href="https://discord.com/invite/eXUBTY6HAu"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-950 px-3 text-xs font-medium text-zinc-200 transition-colors hover:border-zinc-700 hover:bg-zinc-900"
          >
            <MessagesSquare className="h-3.5 w-3.5 text-zinc-400" />
            <span>Discord</span>
          </a>
          <a
            href="https://t.me/universidadebrasileiralivre"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-950 px-3 text-xs font-medium text-zinc-200 transition-colors hover:border-zinc-700 hover:bg-zinc-900"
          >
            <Send className="h-3.5 w-3.5 text-zinc-400" />
            <span>Telegram</span>
          </a>
          <Button
            type="button"
            size="sm"
            onClick={() => setIsComposerOpen((prev) => !prev)}
            className="h-9 cursor-pointer bg-zinc-100 font-medium text-zinc-950 hover:bg-white"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Novo tópico</span>
          </Button>
        </div>
      </div>

      {isComposerOpen && (
        <form
          onSubmit={handleCreateThread}
          className="space-y-4 rounded-xl border border-zinc-800 bg-zinc-900/60 p-5"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <fieldset className="m-0 border-0 p-0">
              <legend className="mb-1.5 block text-xs font-medium text-zinc-300">
                Categoria
              </legend>
              <div className="flex flex-wrap gap-1.5">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={cn(
                      "cursor-pointer rounded-md border px-2.5 py-1 text-xs transition-colors",
                      category === cat
                        ? "border-zinc-600 bg-zinc-800 text-zinc-50"
                        : "border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-zinc-200",
                    )}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </fieldset>

            {!defaultSubjectSlug &&
              subjectOptions &&
              subjectOptions.length > 0 && (
                <div>
                  <label
                    htmlFor="debate-subject-select"
                    className="mb-1.5 block text-xs font-medium text-zinc-300"
                  >
                    Disciplina relacionada
                  </label>
                  <select
                    id="debate-subject-select"
                    value={targetSlug}
                    onChange={(e) => setTargetSlug(e.target.value)}
                    className="h-9 w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 text-xs text-zinc-100"
                  >
                    {subjectOptions.map((opt) => (
                      <option key={opt.slug} value={opt.slug}>
                        {opt.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
          </div>

          <Input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Assunto do tópico..."
            className="border-zinc-800 bg-zinc-950 text-sm text-zinc-100"
          />

          <textarea
            required
            rows={3}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Descreva sua dúvida conceitual, raciocínio ou sugestão de estudo..."
            className="w-full rounded-lg border border-zinc-800 bg-zinc-950 p-3 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-600 focus:outline-none"
          />

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setIsComposerOpen(false)}
              className="cursor-pointer border-zinc-800 bg-zinc-950 text-zinc-300"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              size="sm"
              className="cursor-pointer bg-zinc-100 font-medium text-zinc-950 hover:bg-white"
            >
              Publicar tópico
            </Button>
          </div>
        </form>
      )}

      <div className="divide-y divide-zinc-800/80 overflow-hidden rounded-xl border border-zinc-800/90 bg-zinc-900/40">
        {combinedEntries.map(({ thread, subjectName }) => {
          const isUpvoted = upvotedSet.has(thread.id);
          const extraReplies = customRepliesByThreadId[thread.id] ?? [];
          const allReplies = [...thread.replies, ...extraReplies];
          const isExpanded = expandedThreadId === thread.id;
          const displayVotes =
            thread.upvotes +
            (isUpvoted && !thread.id.startsWith("custom-thread-") ? 1 : 0);

          return (
            <article key={thread.id} className="p-5">
              <div className="flex items-start gap-4">
                <button
                  type="button"
                  onClick={() => toggleThreadUpvote(thread.id)}
                  aria-pressed={isUpvoted}
                  className={cn(
                    "flex shrink-0 cursor-pointer flex-col items-center rounded-lg border px-2.5 py-1.5 text-xs transition-colors",
                    isUpvoted
                      ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                      : "border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200",
                  )}
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                  <span className="mt-0.5 font-mono font-medium">
                    {displayVotes}
                  </span>
                </button>

                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                    <span className="rounded border border-zinc-800 bg-zinc-950 px-2 py-0.5 text-zinc-300">
                      {thread.category}
                    </span>
                    {subjectName && !defaultSubjectSlug && (
                      <Link
                        href={routes.subject(thread.subjectSlug)}
                        prefetch={false}
                        className="font-medium text-zinc-200 underline-offset-4 hover:text-white hover:underline"
                      >
                        {subjectName}
                      </Link>
                    )}
                    <span>·</span>
                    <span>{thread.authorName}</span>
                    <span>·</span>
                    <span>{thread.createdAtLabel}</span>
                  </div>

                  <h4 className="text-sm font-semibold text-zinc-50 sm:text-base">
                    {thread.title}
                  </h4>

                  <p className="text-sm leading-relaxed text-zinc-300">
                    {thread.prompt}
                  </p>

                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedThreadId(isExpanded ? null : thread.id)
                      }
                      className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-zinc-400 transition-colors hover:text-zinc-100"
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                      <span>
                        {isExpanded
                          ? "Ocultar respostas"
                          : `${allReplies.length} ${allReplies.length === 1 ? "resposta" : "respostas"} · Responder`}
                      </span>
                    </button>
                  </div>

                  {isExpanded && (
                    <div className="mt-3 space-y-3 border-t border-zinc-800/80 pt-3">
                      {allReplies.map((reply) => (
                        <div
                          key={reply.id}
                          className="rounded-lg border border-zinc-800/70 bg-zinc-950/70 p-3 text-xs leading-relaxed text-zinc-300"
                        >
                          <div className="mb-1 flex items-center gap-2 text-[11px] text-zinc-400">
                            <span className="font-semibold text-zinc-200">
                              {reply.authorName}
                            </span>
                            {reply.authorRole && <span>{reply.authorRole}</span>}
                            <span>·</span>
                            <span>{reply.createdAtLabel}</span>
                          </div>
                          <p>{reply.content}</p>
                        </div>
                      ))}

                      <div className="flex flex-col gap-2 sm:flex-row">
                        <Input
                          value={replyDraft}
                          onChange={(e) => setReplyDraft(e.target.value)}
                          placeholder="Escreva uma resposta para este tópico..."
                          className="h-9 border-zinc-800 bg-zinc-950 text-xs text-zinc-100"
                        />
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => handleReplySubmit(thread.id)}
                          className="h-9 shrink-0 cursor-pointer bg-zinc-100 text-zinc-950 hover:bg-white"
                        >
                          Enviar resposta
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};

export default CommunityDebatePanel;
