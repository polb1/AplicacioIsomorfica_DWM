import { DashboardSkeleton } from "@/components/Skeletons";

export default function Loading() {
  return (
    <>
      <div className="mb-8 h-9 w-48 animate-pulse rounded-md bg-zinc-900" />
      <DashboardSkeleton />
    </>
  );
}
