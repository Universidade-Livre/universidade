"use client";

import {
  CommunityDebateReply,
  CommunityDebateThread,
  DebateCategory,
} from "@/shared/types/learning/learning-resources.interface";
import { useSyncExternalStore } from "react";

const STORAGE_KEY = "ubl:learning-activity:v1";
const CHANGE_EVENT = "ubl:learning-activity-changed";

export interface UserCustomThreadInput {
  subjectSlug: string;
  title: string;
  category: DebateCategory;
  authorName: string;
  prompt: string;
  tags: string[];
}

export interface LearningActivityState {
  bookmarkedLessonIds: string[];
  readDocumentIds: string[];
  completedLabIds: string[];
  completedLabTaskIds: string[];
  questionAnswers: Record<string, string>;
  upvotedThreadIds: string[];
  customThreads: CommunityDebateThread[];
  customRepliesByThreadId: Record<string, CommunityDebateReply[]>;
}

const DEFAULT_STATE: LearningActivityState = {
  bookmarkedLessonIds: [],
  readDocumentIds: [],
  completedLabIds: [],
  completedLabTaskIds: [],
  questionAnswers: {},
  upvotedThreadIds: [],
  customThreads: [],
  customRepliesByThreadId: {},
};

let cachedRaw: string | null = null;
let cachedSnapshot: LearningActivityState = DEFAULT_STATE;

const readActivitySnapshot = (): LearningActivityState => {
  if (typeof window === "undefined") {
    return DEFAULT_STATE;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      cachedRaw = null;
      cachedSnapshot = DEFAULT_STATE;
      return DEFAULT_STATE;
    }

    if (raw === cachedRaw) {
      return cachedSnapshot;
    }

    const parsed = JSON.parse(raw) as Partial<LearningActivityState>;
    cachedRaw = raw;
    cachedSnapshot = {
      bookmarkedLessonIds: Array.isArray(parsed.bookmarkedLessonIds)
        ? parsed.bookmarkedLessonIds
        : [],
      readDocumentIds: Array.isArray(parsed.readDocumentIds)
        ? parsed.readDocumentIds
        : [],
      completedLabIds: Array.isArray(parsed.completedLabIds)
        ? parsed.completedLabIds
        : [],
      completedLabTaskIds: Array.isArray(parsed.completedLabTaskIds)
        ? parsed.completedLabTaskIds
        : [],
      questionAnswers:
        parsed.questionAnswers && typeof parsed.questionAnswers === "object"
          ? parsed.questionAnswers
          : {},
      upvotedThreadIds: Array.isArray(parsed.upvotedThreadIds)
        ? parsed.upvotedThreadIds
        : [],
      customThreads: Array.isArray(parsed.customThreads)
        ? parsed.customThreads
        : [],
      customRepliesByThreadId:
        parsed.customRepliesByThreadId &&
        typeof parsed.customRepliesByThreadId === "object"
          ? parsed.customRepliesByThreadId
          : {},
    };

    return cachedSnapshot;
  } catch {
    return DEFAULT_STATE;
  }
};

const getServerSnapshot = (): LearningActivityState => DEFAULT_STATE;

const writeActivityState = (
  updater: (prev: LearningActivityState) => LearningActivityState,
): void => {
  if (typeof window === "undefined") {
    return;
  }

  try {
    const current = readActivitySnapshot();
    const next = updater(current);
    const serialized = JSON.stringify(next);
    cachedRaw = serialized;
    cachedSnapshot = next;
    window.localStorage.setItem(STORAGE_KEY, serialized);
    window.dispatchEvent(new Event(CHANGE_EVENT));
  } catch {
    // Ignore storage quota or private browsing errors
  }
};

const subscribeActivity = (onStoreChange: () => void) => {
  const handleStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === null) {
      onStoreChange();
    }
  };

  window.addEventListener("storage", handleStorage);
  window.addEventListener(CHANGE_EVENT, onStoreChange);

  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(CHANGE_EVENT, onStoreChange);
  };
};

const toggleArrayItem = (items: string[], id: string): string[] =>
  items.includes(id) ? items.filter((item) => item !== id) : [...items, id];

export const toggleLessonBookmark = (lessonId: string): void => {
  writeActivityState((prev) => ({
    ...prev,
    bookmarkedLessonIds: toggleArrayItem(prev.bookmarkedLessonIds, lessonId),
  }));
};

export const toggleDocumentRead = (documentId: string): void => {
  writeActivityState((prev) => ({
    ...prev,
    readDocumentIds: toggleArrayItem(prev.readDocumentIds, documentId),
  }));
};

export const toggleLabTaskCompleted = (taskId: string): void => {
  writeActivityState((prev) => ({
    ...prev,
    completedLabTaskIds: toggleArrayItem(prev.completedLabTaskIds, taskId),
  }));
};

export const toggleLabCompleted = (labId: string): void => {
  writeActivityState((prev) => ({
    ...prev,
    completedLabIds: toggleArrayItem(prev.completedLabIds, labId),
  }));
};

export const submitQuestionAnswer = (
  questionId: string,
  optionId: string,
): void => {
  writeActivityState((prev) => ({
    ...prev,
    questionAnswers: {
      ...prev.questionAnswers,
      [questionId]: optionId,
    },
  }));
};

export const resetQuestionAnswers = (questionIds: string[]): void => {
  writeActivityState((prev) => {
    const nextAnswers = { ...prev.questionAnswers };
    for (const id of questionIds) {
      delete nextAnswers[id];
    }
    return {
      ...prev,
      questionAnswers: nextAnswers,
    };
  });
};

export const toggleThreadUpvote = (threadId: string): void => {
  writeActivityState((prev) => ({
    ...prev,
    upvotedThreadIds: toggleArrayItem(prev.upvotedThreadIds, threadId),
  }));
};

export const createCommunityThread = (input: UserCustomThreadInput): void => {
  const newThread: CommunityDebateThread = {
    id: `custom-thread-${Date.now()}`,
    subjectSlug: input.subjectSlug,
    title: input.title.trim(),
    category: input.category,
    authorName: input.authorName.trim() || "Estudante UBL",
    authorRole: "Comunidade UBL",
    createdAtLabel: "Agora mesmo",
    prompt: input.prompt.trim(),
    tags: input.tags.filter((tag) => tag.trim().length > 0),
    upvotes: 1,
    replies: [],
  };

  writeActivityState((prev) => ({
    ...prev,
    customThreads: [newThread, ...prev.customThreads],
    upvotedThreadIds: [...prev.upvotedThreadIds, newThread.id],
  }));
};

export const addCommunityReply = (
  threadId: string,
  authorName: string,
  content: string,
): void => {
  const reply: CommunityDebateReply = {
    id: `reply-${Date.now()}`,
    authorName: authorName.trim() || "Estudante UBL",
    authorRole: "Comunidade UBL",
    content: content.trim(),
    createdAtLabel: "Agora mesmo",
  };

  writeActivityState((prev) => ({
    ...prev,
    customRepliesByThreadId: {
      ...prev.customRepliesByThreadId,
      [threadId]: [...(prev.customRepliesByThreadId[threadId] ?? []), reply],
    },
  }));
};

export const useLearningActivity = () =>
  useSyncExternalStore(
    subscribeActivity,
    readActivitySnapshot,
    getServerSnapshot,
  );
