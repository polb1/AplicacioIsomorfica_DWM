import { Skeleton } from "@/components/Card";

export function DashboardSkeleton() {
  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-36" />)}
      </div>
      <Skeleton className="h-72" />
    </div>
  );
}

export function TableSkeleton() {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900">
      <div className="flex gap-3 border-b border-zinc-800 p-4">
        <div className="h-9 w-72 animate-pulse rounded-md bg-zinc-800" />
        <div className="h-9 w-80 animate-pulse rounded-md bg-zinc-800" />
      </div>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="flex items-center gap-6 border-b border-zinc-800/60 px-4 py-4 last:border-0">
          <div className="h-4 w-48 animate-pulse rounded bg-zinc-800" />
          <div className="h-4 w-20 animate-pulse rounded-full bg-zinc-800" />
          <div className="h-4 w-24 animate-pulse rounded bg-zinc-800" />
          <div className="ml-auto h-4 w-16 animate-pulse rounded bg-zinc-800" />
        </div>
      ))}
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div className="mt-4 space-y-6">
      <div className="h-9 w-72 animate-pulse rounded-md bg-zinc-900" />
      <Skeleton className="h-24" />
      <div className="grid gap-6 lg:grid-cols-5">
        <Skeleton className="h-80 lg:col-span-3" />
        <Skeleton className="h-80 lg:col-span-2" />
      </div>
    </div>
  );
}
