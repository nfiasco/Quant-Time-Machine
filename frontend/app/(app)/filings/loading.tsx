import { Skeleton } from "@/components/ui/skeleton";

// Shown on a first visit and when arriving from another page. A new company or window on
// this page keeps the old view (dimmed) instead, since only the search params change.
export default function Loading() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true">
      <span className="sr-only" role="status">
        Loading the filing timeline…
      </span>
      <div className="flex flex-col gap-2">
        <Skeleton className="h-7 w-32" />
        <Skeleton className="h-4 w-full max-w-md" />
      </div>
      <Skeleton className="h-56 rounded-xl lg:h-44" />
      <div className="flex flex-col gap-2">
        <Skeleton className="h-5 w-full max-w-sm" />
        <Skeleton className="h-4 w-full max-w-xs" />
      </div>
      <Skeleton className="h-40 rounded-xl" />
      <div className="flex flex-col gap-3 rounded-xl bg-card p-4 ring-1 ring-foreground/10">
        <Skeleton className="h-5 w-72 max-w-full" />
        <Skeleton className="h-4 w-full max-w-lg" />
        <Skeleton className="h-64 rounded-lg" />
        {[0, 1, 2, 3].map((row) => (
          <Skeleton key={row} className="h-6" />
        ))}
      </div>
    </div>
  );
}
