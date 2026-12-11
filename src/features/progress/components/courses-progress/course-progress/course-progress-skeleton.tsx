import { Skeleton } from "@/shared/components/ui/skeleton";

export const CourseProgressSkeleton = () => {
  return (
    <div className="min-h-0 w-full flex-1 lg:overflow-y-auto">
      <div className="mx-auto flex w-full max-w-7xl flex-col px-5 py-6 sm:px-8 sm:py-7">
        <div className="flex flex-col gap-5 pb-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2.5">
            <Skeleton className="h-8 w-56 bg-zinc-800 sm:w-72" />
            <Skeleton className="h-4 w-72 max-w-full bg-zinc-900" />
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
            <Skeleton className="h-8 w-44 bg-zinc-900" />
            <Skeleton className="h-10 w-40 rounded-lg bg-zinc-800" />
          </div>
        </div>

        <Skeleton className="h-0.5 w-full bg-zinc-800" />

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800/80 py-4">
          <div className="flex flex-wrap gap-1.5">
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} className="h-7 w-20 rounded-md bg-zinc-900" />
            ))}
          </div>
          <Skeleton className="h-8 w-56 rounded-md bg-zinc-900" />
        </div>

        <div className="grid grid-cols-1 gap-3 pt-6 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-28 w-full rounded-xl bg-zinc-900" />
          ))}
        </div>
      </div>
    </div>
  );
};

export default CourseProgressSkeleton;
