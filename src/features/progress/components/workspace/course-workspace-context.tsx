"use client";

import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

interface CourseWorkspaceContextValue {
  isSidebarOpen: boolean;
  isMobileDrawerOpen: boolean;
  isFocusMode: boolean;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  setMobileDrawerOpen: (open: boolean) => void;
  toggleFocusMode: () => void;
  setFocusMode: (focus: boolean) => void;
}

const CourseWorkspaceContext = createContext<CourseWorkspaceContextValue | null>(
  null,
);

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

  const value = useMemo<CourseWorkspaceContextValue>(
    () => ({
      isSidebarOpen,
      isMobileDrawerOpen,
      isFocusMode,
      toggleSidebar,
      setSidebarOpen: setIsSidebarOpen,
      setMobileDrawerOpen: setIsMobileDrawerOpen,
      toggleFocusMode,
      setFocusMode: setIsFocusMode,
    }),
    [isSidebarOpen, isMobileDrawerOpen, isFocusMode, toggleSidebar, toggleFocusMode],
  );

  return (
    <CourseWorkspaceContext.Provider value={value}>
      {children}
    </CourseWorkspaceContext.Provider>
  );
};

export const useCourseWorkspace = (): CourseWorkspaceContextValue => {
  const ctx = useContext(CourseWorkspaceContext);
  if (!ctx) {
    throw new Error(
      "useCourseWorkspace deve ser usado dentro de CourseWorkspaceProvider.",
    );
  }
  return ctx;
};
