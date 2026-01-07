export default function Skeleton({ className }: { className?: string }) {
  return (
    <div className={`animate-pulse bg-slate-200 rounded ${className || ""}`} />
  );
}

export function TableRowSkeleton() {
  return (
    <tr className="border-b last:border-0">
      <td className="py-4 pr-4">
        <Skeleton className="h-4 w-48" />
      </td>
      <td className="py-4 pr-4">
        <Skeleton className="h-4 w-20" />
      </td>
      <td className="py-4 pr-4">
        <Skeleton className="h-6 w-10 rounded-full" />
      </td>
      <td className="py-4">
        <Skeleton className="h-8 w-20" />
      </td>
    </tr>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Header skeleton */}
      <div className="space-y-2">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-72" />
      </div>

      {/* Create URL card skeleton */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex gap-3">
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-11 w-full" />
          </div>
          <div className="self-end">
            <Skeleton className="h-11 w-24" />
          </div>
        </div>
      </div>

      {/* Table skeleton */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <table className="w-full">
          <thead>
            <tr className="border-b">
              <th className="py-3">
                <Skeleton className="h-4 w-16" />
              </th>
              <th className="py-3">
                <Skeleton className="h-4 w-12" />
              </th>
              <th className="py-3">
                <Skeleton className="h-4 w-12" />
              </th>
              <th className="py-3">
                <Skeleton className="h-4 w-16" />
              </th>
            </tr>
          </thead>
          <tbody>
            {[1, 2, 3, 4, 5].map((i) => (
              <TableRowSkeleton key={i} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
