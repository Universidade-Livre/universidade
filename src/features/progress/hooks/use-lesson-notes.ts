"use client";

import { authClient } from "@/shared/lib/auth-client";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

const NOTES_EVENT = "ubl:lesson-notes-updated";
const getNotesStorageKey = (userId: string | null, lessonId: string) =>
  `ubl:lesson-notes:${userId ?? "guest"}:${lessonId}`;
const getEmptySnapshot = () => "";

export const useLessonNotes = (lessonId: string) => {
  const { data: session } = authClient.useSession();
  const userId = session?.user?.id ?? null;
  const storageKey = getNotesStorageKey(userId, lessonId);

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

  const updateNotes = useCallback(
    (value: string) => {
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
    },
    [storageKey],
  );

  const copyNotes = useCallback(async () => {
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
  }, [notes]);

  const clearNotes = useCallback(() => {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    updateNotes("");
    setConfirmClear(false);
  }, [confirmClear, updateNotes]);

  return {
    notes,
    copied,
    confirmClear,
    updateNotes,
    copyNotes,
    clearNotes,
  };
};
