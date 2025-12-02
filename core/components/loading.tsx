import { Skeleton } from "./ui/skeleton";

export default function Loading() {
  return (
    <div className="p-4">
      <div className="space-y-3">
        <Skeleton className="h-5 w-1/5" />
        <Skeleton className="h-4 w-3/5" />
        <Skeleton className="h-4 w-3/5" />
      </div>
    </div>
  );
}
