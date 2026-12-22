import { Skeleton } from "@/shared/components/ui/skeleton";

export default function SubjectLoading() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-10 w-64 rounded-lg bg-zinc-900" />
      <Skeleton className="h-14 w-full rounded-xl bg-zinc-900" />
      <Skeleton className="h-14 w-full rounded-xl bg-zinc-900" />
      <Skeleton className="h-14 w-full rounded-xl bg-zinc-900" />
    </div>
  );
}
