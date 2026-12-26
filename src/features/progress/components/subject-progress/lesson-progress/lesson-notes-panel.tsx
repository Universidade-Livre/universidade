"use client";

import { Button } from "@/shared/components/ui/button";
import { Check, Copy, NotebookPen, Trash2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

interface LessonNotesPanelProps {
  lessonId: string;
  lessonName: string;
}

const NOTES_EVENT = "ubl:lesson-notes-updated";
const getNotesStorageKey = (lessonId: string) => `ubl:lesson-notes:${lessonId}`;
const getEmptySnapshot = () => "";

export const LessonNotesPanel = ({
  lessonId,
  lessonName,
}: LessonNotesPanelProps) => {
  const [copied, setCopied] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const copyTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current !== null) {
        window.clearTimeout(copyTimeoutRef.current);
      }
    };
  }, []);

  const storageKey = getNotesStorageKey(lessonId);

  const subscribe = useCallback(
    (onStoreChange: () => void) => {
      const handleStorage = (event: StorageEvent) => {
        if (event.key === storageKey || event.key === null) {
          onStoreChange();
        }
      };
      const handleLocalUpdate = () => onStoreChange();

      window.addEventListener("storage", handleStorage);
      window.addEventListener(NOTES_EVENT, handleLocalUpdate);
      return () => {
        window.removeEventListener("storage", handleStorage);
        window.removeEventListener(NOTES_EVENT, handleLocalUpdate);
      };
    },
    [storageKey],
  );

  const getSnapshot = useCallback(() => {
    try {
      return window.localStorage.getItem(storageKey) ?? "";
    } catch {
      return "";
    }
  }, [storageKey]);

  const notes = useSyncExternalStore(subscribe, getSnapshot, getEmptySnapshot);

  const handleChange = (value: string) => {
    setConfirmClear(false);
    try {
      if (value.trim().length === 0) {
        window.localStorage.removeItem(storageKey);
      } else {
        window.localStorage.setItem(storageKey, value);
      }
      window.dispatchEvent(new Event(NOTES_EVENT));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  };

  const handleCopy = async () => {
    if (!notes.trim()) {
      return;
    }
    try {
      await navigator.clipboard.writeText(notes);
      setCopied(true);
      if (copyTimeoutRef.current !== null) {
        window.clearTimeout(copyTimeoutRef.current);
      }
      copyTimeoutRef.current = window.setTimeout(() => {
        setCopied(false);
        copyTimeoutRef.current = null;
      }, 1800);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const handleClear = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    handleChange("");
    setConfirmClear(false);
  };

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
                onClick={() => void handleCopy()}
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
                onClick={handleClear}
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
        onChange={(event) => handleChange(event.target.value)}
        placeholder={`Registre definições, fórmulas, dúvidas ou timestamps de "${lessonName}"...`}
        aria-label="Anotações pessoais da aula"
        rows={7}
        className="w-full resize-y rounded-lg border border-border-subtle bg-background px-3.5 py-3 text-sm leading-relaxed text-foreground placeholder:text-muted-foreground focus:border-ubl-blue-text/60 focus:outline-none focus:ring-1 focus:ring-ubl-blue-text/40"
      />

      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>As anotações são vinculadas exclusivamente a esta aula.</span>
        <span className="tabular-nums">{`${notes.length} caracteres`}</span>
      </div>
    </div>
  );
};

export default LessonNotesPanel;
