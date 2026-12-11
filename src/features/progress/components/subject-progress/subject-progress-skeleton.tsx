import { Skeleton } from "@/shared/components/ui/skeleton";

export const SubjectProgressSkeleton = () => {
  return (
    <div className="flex min-h-0 flex-1 overflow-hidden">
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto">
        <div className="flex h-12 shrink-0 items-center justify-between border-b border-zinc-800 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Skeleton className="h-6 w-20 rounded-md bg-zinc-800" />
            <Skeleton className="h-4 w-44 rounded-sm bg-zinc-800" />
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="h-7 w-24 rounded-md bg-zinc-800" />
            <Skeleton className="h-7 w-20 rounded-md bg-zinc-800" />
          </div>
        </div>

        <div className="mx-auto w-full max-w-5xl space-y-5 px-4 py-4 sm:px-6 sm:py-5">
          <Skeleton className="aspect-video w-full rounded-xl bg-zinc-800/70" />
          <div className="space-y-4 border-b border-zinc-800 pb-5">
            <div className="flex gap-2">
              <Skeleton className="h-6 w-28 rounded-md bg-zinc-800" />
              <Skeleton className="h-6 w-20 rounded-md bg-zinc-800" />
            </div>
            <Skeleton className="h-8 w-3/4 rounded-md bg-zinc-800" />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-2">
                <Skeleton className="h-8 w-28 rounded-md bg-zinc-800" />
                <Skeleton className="h-8 w-28 rounded-md bg-zinc-800" />
              </div>
              <div className="flex gap-2">
                <Skeleton className="h-8 w-40 rounded-md bg-zinc-800" />
                <Skeleton className="h-8 w-40 rounded-md bg-ubl-green/25" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <aside className="hidden w-80 shrink-0 flex-col border-l border-zinc-800 bg-sidebar lg:flex xl:w-88">
        <div className="space-y-3 border-b border-zinc-800 p-4">
          <div className="flex items-center justify-between">
            <Skeleton className="h-4 w-32 bg-zinc-800" />
            <Skeleton className="h-4 w-12 bg-zinc-800" />
          </div>
          <Skeleton className="h-1.5 w-full rounded-full bg-zinc-800" />
          <Skeleton className="h-8 w-full rounded-lg bg-zinc-800" />
        </div>
        <div className="space-y-2 p-3">
          {Array.from({ length: 7 }).map((_, idx) => (
            <Skeleton
              key={idx}
              className="h-16 w-full rounded-lg bg-zinc-800/70"
            />
          ))}
        </div>
      </aside>
    </div>
  );
};

export default SubjectProgressSkeleton;
