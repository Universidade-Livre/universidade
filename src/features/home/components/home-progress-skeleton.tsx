import { Skeleton } from "@/shared/components/ui/skeleton";

export const HomeProgressSkeleton = () => {
  return (
    <section
      aria-hidden="true"
      className="border-t border-border-subtle bg-background px-4 py-12 sm:px-6 sm:py-16"
    >
      <div className="mx-auto w-full max-w-7xl space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <Skeleton className="h-8 w-64 bg-secondary" />
            <Skeleton className="h-4 w-80 max-w-full bg-muted" />
          </div>
          <Skeleton className="h-9 w-36 rounded-md bg-secondary" />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="flex min-h-44 flex-col justify-between gap-4 rounded-xl border border-border-subtle bg-sidebar p-5"
            >
              <div className="space-y-2">
                <Skeleton className="h-3.5 w-32 bg-secondary" />
                <Skeleton className="h-5 w-4/5 bg-secondary" />
              </div>
              <div className="space-y-2.5">
                <Skeleton className="h-1.5 w-full rounded-full bg-secondary" />
                <Skeleton className="h-8 w-full rounded-md bg-card" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HomeProgressSkeleton;
