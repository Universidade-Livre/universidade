import { Skeleton } from "@/shared/components/ui/skeleton";

export function SubjectsCatalogLoading() {
  return (
    <div className="flex w-full flex-col bg-background">
      <div className="w-full border-b border-border bg-card">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-3 px-4 py-8 sm:px-6 sm:py-10">
          <Skeleton className="h-5 w-32 bg-muted" />
          <Skeleton className="h-8 w-72 bg-muted" />
          <Skeleton className="h-4 w-[28rem] max-w-full bg-muted" />
        </div>
      </div>

      <div className="mx-auto flex w-full max-w-7xl flex-col gap-9 px-4 py-7 sm:px-6 sm:py-8">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {Array.from({ length: 2 }).map((_, index) => (
            <div
              key={index}
              className="flex min-h-44 flex-col justify-between rounded-xl border border-border-subtle bg-card p-5"
            >
              <div className="space-y-2.5">
                <Skeleton className="h-5 w-36 bg-muted" />
                <Skeleton className="h-6 w-52 bg-muted" />
                <Skeleton className="h-4 w-72 max-w-full bg-muted" />
              </div>
              <div className="flex items-center justify-between pt-4">
                <Skeleton className="h-4 w-28 bg-muted" />
                <Skeleton className="h-7 w-32 bg-muted" />
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-2.5">
            <Skeleton className="h-6 w-40 bg-muted" />
            <Skeleton className="h-5 w-10 rounded-md bg-muted" />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <div
                key={index}
                className="flex flex-col overflow-hidden rounded-xl border border-border-subtle bg-card"
              >
                <Skeleton className="h-32 w-full rounded-none bg-muted" />
                <div className="space-y-3 p-4">
                  <div className="space-y-2">
                    <Skeleton className="h-3.5 w-24 bg-muted" />
                    <Skeleton className="h-5 w-4/5 bg-muted" />
                  </div>
                  <div className="flex items-center justify-between border-t border-border-subtle pt-3">
                    <Skeleton className="h-4 w-24 bg-muted" />
                    <Skeleton className="h-7 w-16 rounded-md bg-muted" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default SubjectsCatalogLoading;
