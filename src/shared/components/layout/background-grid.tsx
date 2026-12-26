"use client";

import { isStudyWorkspacePath } from "@/shared/lib/routes";
import { usePathname } from "next/navigation";

export const BackgroundGrid = () => {
  const pathname = usePathname();
  if (
    isStudyWorkspacePath(pathname) ||
    pathname === "/disciplinas" ||
    pathname.startsWith("/disciplinas/")
  ) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-0 pointer-events-none">
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-size-[40px_40px]"></div>
    </div>
  );
};

export default BackgroundGrid;
