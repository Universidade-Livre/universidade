"use client";

import { useLessonNotes } from "@/features/progress/hooks/use-lesson-notes";
import { Button } from "@/shared/components/ui/button";
import { Check, Copy, NotebookPen, Trash2 } from "lucide-react";

interface LessonNotesPanelProps {
  lessonId: string;
  lessonName: string;
}

export const LessonNotesPanel = ({
  lessonId,
  lessonName,
}: LessonNotesPanelProps) => {
  const { notes, copied, confirmClear, updateNotes, copyNotes, clearNotes } =
    useLessonNotes(lessonId);

  return (
    <div className="space-y-3 rounded-xl border border-border-subtle bg-card p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <NotebookPen className="h-4 w-4 text-ubl-blue-text" />
          <h3 className="text-sm font-semibold text-foreground">
            Caderno desta aula
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">
            Salvo localmente neste navegador
          </span>

          {notes.trim().length > 0 && (
            <>
              <Button
                type="button"
                size="xs"
                variant="outline"
                onClick={() => void copyNotes()}
              >
                {copied ? (
                  <>
                    <Check className="h-3 w-3 text-ubl-green" />
                    <span>Copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    <span>Copiar</span>
                  </>
                )}
              </Button>
              <Button
                type="button"
                size="xs"
                variant={confirmClear ? "destructive" : "outline"}
                onClick={clearNotes}
              >
                <Trash2 className="h-3 w-3" />
                <span>{confirmClear ? "Confirmar limpeza" : "Limpar"}</span>
              </Button>
            </>
          )}
        </div>
      </div>

      <textarea
        value={notes}
        onChange={(event) => updateNotes(event.target.value)}
        placeholder={`Registre definições, fórmulas, dúvidas ou timestamps de "${lessonName}"...`}
        aria-label="Anotações pessoais da aula"
        rows={7}
        className="w-full resize-y rounded-lg border border-border-subtle bg-background px-3.5 py-3 text-sm leading-relaxed text-foreground placeholder:text-muted-foreground focus:border-ubl-blue-text/60 focus:outline-none focus:ring-1 focus:ring-ubl-blue-text/40"
      />

      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>As anotações são vinculadas exclusivamente a esta conta e aula.</span>
        <span className="tabular-nums">{`${notes.length} caracteres`}</span>
      </div>
    </div>
  );
};

export default LessonNotesPanel;
