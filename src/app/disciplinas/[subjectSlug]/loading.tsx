import { Skeleton } from "@/shared/components/ui/skeleton";

export function SubjectDetailLoading() {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 sm:py-10">
      <Skeleton className="h-4 w-56 bg-muted" />

      <div className="overflow-hidden rounded-2xl border border-border-subtle bg-card">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="space-y-4 p-6 sm:p-8 lg:col-span-8">
            <div className="flex gap-2">
              <Skeleton className="h-5 w-28 bg-muted" />
              <Skeleton className="h-5 w-24 bg-muted" />
            </div>
            <Skeleton className="h-9 w-3/4 bg-muted" />
            <Skeleton className="h-4 w-full max-w-xl bg-muted" />
            <Skeleton className="h-4 w-48 bg-muted" />
            <div className="flex gap-3 pt-4">
              <Skeleton className="h-9 w-36 bg-muted" />
              <Skeleton className="h-9 w-36 bg-muted" />
            </div>
          </div>
          <Skeleton className="h-44 w-full rounded-none lg:col-span-4 lg:h-full bg-muted" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-8">
          <Skeleton className="h-6 w-44 bg-muted" />
          <div className="rounded-xl border border-border-subtle bg-card p-4 space-y-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} className="h-10 w-full bg-muted" />
            ))}
          </div>
        </div>
        <div className="space-y-4 lg:col-span-4">
          <Skeleton className="h-36 w-full rounded-xl bg-card" />
          <Skeleton className="h-32 w-full rounded-xl bg-card" />
          <Skeleton className="h-32 w-full rounded-xl bg-card" />
        </div>
      </div>
    </div>
  );
}

export default SubjectDetailLoading;
