import { Skeleton } from "@/shared/components/ui/skeleton";

export const CourseProgressSkeleton = () => {
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
      <div className="flex h-12 shrink-0 items-center justify-between border-b border-zinc-800 px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <Skeleton className="h-6 w-20 rounded-md bg-zinc-800" />
          <Skeleton className="h-4 w-48 rounded-sm bg-zinc-800" />
        </div>
        <Skeleton className="h-6 w-24 rounded-md bg-zinc-800" />
      </div>

      <div className="mx-auto w-full max-w-5xl space-y-8 px-4 py-6 sm:px-8 sm:py-8">
        <div className="space-y-5 rounded-2xl border border-zinc-800 bg-card p-5 sm:p-7">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="space-y-2.5">
              <Skeleton className="h-8 w-72 max-w-full bg-zinc-800" />
              <Skeleton className="h-4 w-56 bg-zinc-800" />
            </div>
            <Skeleton className="h-10 w-52 rounded-lg bg-ubl-green/25" />
          </div>
          <Skeleton className="h-2 w-full rounded-full bg-zinc-800" />
          <div className="flex gap-2">
            {Array.from({ length: 6 }).map((_, idx) => (
              <Skeleton
                key={idx}
                className="h-7 w-20 rounded-lg bg-zinc-800/70"
              />
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <Skeleton className="h-6 w-40 bg-zinc-800" />
          {Array.from({ length: 5 }).map((_, idx) => (
            <Skeleton
              key={idx}
              className="h-28 w-full rounded-xl bg-zinc-800/60"
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default CourseProgressSkeleton;
