import { Skeleton } from "@/shared/components/ui/skeleton";

export const CourseProgressSkeleton = () => {
  return (
    <div className="w-full pb-12">
      <div className="overflow-hidden rounded-2xl border border-zinc-800/90 bg-zinc-950/90">
        <div className="space-y-6 border-b border-zinc-800/80 p-6 sm:p-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="space-y-3">
              <div className="flex gap-2">
                <Skeleton className="h-6 w-28 rounded-full bg-zinc-800" />
                <Skeleton className="h-6 w-24 rounded-full bg-zinc-800" />
              </div>
              <Skeleton className="h-9 w-72 bg-zinc-800 sm:w-96" />
              <Skeleton className="h-4 w-full max-w-xl bg-zinc-900" />
            </div>
            <div className="flex gap-2.5">
              <Skeleton className="h-10 w-28 rounded-lg bg-zinc-800" />
              <Skeleton className="h-10 w-44 rounded-lg bg-zinc-800" />
            </div>
          </div>

          <Skeleton className="h-24 w-full rounded-xl bg-zinc-900" />
        </div>

        <div className="space-y-4 border-b border-zinc-800/80 bg-zinc-900/35 p-5 sm:p-6">
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-8 w-28 rounded-lg bg-zinc-900" />
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} className="h-7 w-24 rounded-md bg-zinc-900" />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 p-5 sm:p-7 md:grid-cols-2">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-32 w-full rounded-xl bg-zinc-900" />
          ))}
        </div>
      </div>
    </div>
  );
};

export default CourseProgressSkeleton;
