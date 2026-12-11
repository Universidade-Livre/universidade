import { Skeleton } from "@/shared/components/ui/skeleton";

export const CourseSkeleton = () => {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-5 pt-2 pb-12 sm:px-8 sm:pt-4 sm:pb-14 lg:px-10">
      <div className="space-y-8">
        <div className="flex flex-col gap-4 border-b border-zinc-800/80 pb-6 md:flex-row md:items-end md:justify-between">
          <div className="space-y-2">
            <Skeleton className="h-9 w-64 bg-zinc-800 sm:h-10 sm:w-80" />
            <Skeleton className="h-4 w-full max-w-xl bg-zinc-900" />
          </div>
          <Skeleton className="h-9 w-40 rounded-lg bg-zinc-800" />
        </div>

        <div className="overflow-hidden rounded-2xl border border-zinc-800/90 bg-zinc-950/90">
          <div className="flex flex-col gap-6 border-b border-zinc-800/80 p-6 sm:p-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="space-y-3">
              <div className="flex gap-2">
                <Skeleton className="h-6 w-20 rounded-full bg-zinc-800" />
                <Skeleton className="h-6 w-28 rounded-full bg-zinc-800" />
              </div>
              <Skeleton className="h-9 w-72 bg-zinc-800 sm:w-96" />
              <Skeleton className="h-4 w-full max-w-xl bg-zinc-900" />
            </div>
            <div className="flex flex-col gap-4 lg:items-end">
              <Skeleton className="h-16 w-72 rounded-xl bg-zinc-900" />
              <div className="flex gap-2.5">
                <Skeleton className="h-10 w-44 rounded-lg bg-zinc-800" />
                <Skeleton className="h-10 w-36 rounded-lg bg-zinc-800" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[290px_minmax(0,1fr)]">
            <div className="space-y-2 border-b border-zinc-800/80 bg-zinc-900/35 p-4 sm:p-5 lg:border-b-0 lg:border-r">
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton key={index} className="h-16 w-full rounded-xl bg-zinc-900" />
              ))}
            </div>
            <div className="grid grid-cols-1 gap-4 p-5 sm:p-7 md:grid-cols-2">
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton key={index} className="h-36 w-full rounded-xl bg-zinc-900" />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseSkeleton;
