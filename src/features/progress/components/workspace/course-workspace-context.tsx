"use client";

import {
  createContext,
  ReactNode,
  use,
  useCallback,
  useMemo,
  useState,
} from "react";

interface CourseWorkspaceState {
  isSidebarOpen: boolean;
  isMobileDrawerOpen: boolean;
  isFocusMode: boolean;
}

interface CourseWorkspaceActions {
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  setMobileDrawerOpen: (open: boolean) => void;
  toggleFocusMode: () => void;
  setFocusMode: (focus: boolean) => void;
}

interface CourseWorkspaceContextValue
  extends CourseWorkspaceState,
    CourseWorkspaceActions {}

const CourseWorkspaceStateContext = createContext<CourseWorkspaceState | null>(
  null,
);

const CourseWorkspaceActionsContext =
  createContext<CourseWorkspaceActions | null>(null);

export const CourseWorkspaceProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(true);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState<boolean>(false);
  const [isFocusMode, setIsFocusMode] = useState<boolean>(false);

  const toggleSidebar = useCallback(() => {
    setIsFocusMode(false);
    setIsSidebarOpen((prev) => !prev);
  }, []);

  const toggleFocusMode = useCallback(() => {
    setIsFocusMode((prev) => !prev);
  }, []);

  const state = useMemo<CourseWorkspaceState>(
    () => ({
      isSidebarOpen,
      isMobileDrawerOpen,
      isFocusMode,
    }),
    [isSidebarOpen, isMobileDrawerOpen, isFocusMode],
  );

  const actions = useMemo<CourseWorkspaceActions>(
    () => ({
      toggleSidebar,
      setSidebarOpen: setIsSidebarOpen,
      setMobileDrawerOpen: setIsMobileDrawerOpen,
      toggleFocusMode,
      setFocusMode: setIsFocusMode,
    }),
    [toggleSidebar, toggleFocusMode],
  );

  return (
    <CourseWorkspaceActionsContext value={actions}>
      <CourseWorkspaceStateContext value={state}>
        {children}
      </CourseWorkspaceStateContext>
    </CourseWorkspaceActionsContext>
  );
};

export const useCourseWorkspaceState = (): CourseWorkspaceState => {
  const ctx = use(CourseWorkspaceStateContext);
  if (!ctx) {
    throw new Error(
      "useCourseWorkspaceState deve ser usado dentro de CourseWorkspaceProvider.",
    );
  }
  return ctx;
};

export const useCourseWorkspaceActions = (): CourseWorkspaceActions => {
  const ctx = use(CourseWorkspaceActionsContext);
  if (!ctx) {
    throw new Error(
      "useCourseWorkspaceActions deve ser usado dentro de CourseWorkspaceProvider.",
    );
  }
  return ctx;
};

export const useCourseWorkspace = (): CourseWorkspaceContextValue => {
  const state = useCourseWorkspaceState();
  const actions = useCourseWorkspaceActions();
  return useMemo(() => ({ ...state, ...actions }), [state, actions]);
};
