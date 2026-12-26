"use client";

import { isStudyWorkspacePath } from "@/shared/lib/routes";
import { usePathname } from "next/navigation";

const START_YEAR: number = 2025;
const CURRENT_YEAR: number = new Date().getFullYear();
const COPYRIGHT_LABEL: string =
  CURRENT_YEAR > START_YEAR
    ? `${START_YEAR}–${CURRENT_YEAR}`
    : START_YEAR.toString();

const Footer = () => {
  const pathname = usePathname();
  if (isStudyWorkspacePath(pathname)) {
    return null;
  }

  return (
    <footer className="flex min-h-14 w-full items-center justify-center border-t border-border bg-card px-4 py-3">
      <p className="text-xs text-muted-foreground">
        © <time dateTime={COPYRIGHT_LABEL}>{COPYRIGHT_LABEL}</time> Universidade Brasileira Livre.
      </p>
    </footer>
  );
};

export default Footer;
