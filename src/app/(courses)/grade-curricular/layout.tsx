import CoursesHero from "@/features/courses/components/courses-hero";
import { ReactNode } from "react";

export const Layout = ({ children }: { children: ReactNode }) => {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col items-center">
      <CoursesHero />
      {children}
    </div>
  );
};

export default Layout;
