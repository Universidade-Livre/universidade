"use client";

import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { Course } from "@/shared/types/course/course.interface";
import { Network, X } from "lucide-react";
import dynamic from "next/dynamic";
import { useState } from "react";

const CourseGraph = dynamic(
  () => import("@/features/courses/components/course/node-graphs/course-graph"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center text-sm text-muted-foreground">
        Carregando mapa de pré-requisitos...
      </div>
    ),
  },
);

interface CourseGraphDialogProps {
  course: Course;
}

const CourseGraphDialog = ({ course }: CourseGraphDialogProps) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <Button
        variant="outline"
        className="h-10 justify-center bg-card px-4 text-sm font-medium"
        onClick={() => setIsOpen(true)}
      >
        <Network className="h-4 w-4 text-ubl-green" />
        <span className="whitespace-nowrap">Visualizar como grafo</span>
      </Button>
      <DialogContent
        showCloseButton={false}
        className="flex h-[90vh] w-[90vw] max-w-none flex-col overflow-hidden rounded-xl border border-border bg-background p-0 shadow-xl sm:max-w-none"
      >
        <div className="flex items-center justify-between border-b border-border bg-card px-4 py-2.5">
          <DialogTitle className="truncate text-xl font-semibold text-foreground sm:text-2xl">
            {course.name}
          </DialogTitle>
          <DialogClose asChild>
            <Button
              size="icon"
              variant="ghost"
              className="h-10 w-10 rounded-full"
            >
              <X className="h-5 w-5" />
            </Button>
          </DialogClose>
        </div>
        <div className="flex min-h-0 w-full flex-1 items-center justify-center overflow-hidden">
          {isOpen && <CourseGraph key={course.id} course={course} />}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CourseGraphDialog;
