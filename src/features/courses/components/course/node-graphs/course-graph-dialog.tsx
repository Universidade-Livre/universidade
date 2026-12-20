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
      <div className="flex h-full w-full items-center justify-center text-sm text-zinc-400">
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
        className="h-10 cursor-pointer justify-center border-zinc-700 bg-zinc-900/80 px-4 text-sm font-medium text-zinc-100 hover:bg-zinc-800 hover:text-white"
        onClick={() => setIsOpen(true)}
      >
        <Network className="h-4 w-4 text-ubl-green" />
        <span className="whitespace-nowrap">Visualizar como grafo</span>
      </Button>
      <DialogContent
        showCloseButton={false}
        className="flex h-[90vh] w-[90vw] max-w-none flex-col overflow-hidden rounded-xl border border-white/10 bg-zinc-950 p-0 shadow-xl sm:max-w-none"
      >
        <div className="flex items-center justify-between border-b border-white/10 bg-zinc-900/80 px-4 py-2.5">
          <DialogTitle className="truncate text-xl font-semibold text-white sm:text-2xl">
            {course.name}
          </DialogTitle>
          <DialogClose asChild>
            <Button
              size="icon"
              className="cursor-pointer h-12 w-12 rounded-full border border-white/10 bg-white/5 text-white/90 hover:bg-white/10 hover:text-white"
            >
              <X className="h-6 w-6" />
            </Button>
          </DialogClose>
        </div>
        <div className="flex min-h-0 w-full flex-1 items-center justify-center overflow-hidden">
          {isOpen ? <CourseGraph key={course.id} course={course} /> : null}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CourseGraphDialog;
