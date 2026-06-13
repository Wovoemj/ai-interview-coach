import { clsx } from "clsx";

interface SkeletonProps {
  className?: string;
  lines?: number;
  type?: "text" | "card" | "list" | "avatar";
}

export function Skeleton({ className, lines = 3, type = "text" }: SkeletonProps) {
  if (type === "card") {
    return (
      <div className={clsx("rounded-lg bg-gray-800/50 p-6 space-y-4 animate-pulse", className)}>
        <div className="h-4 bg-gray-700 rounded w-1/3" />
        <div className="h-3 bg-gray-700 rounded w-full" />
        <div className="h-3 bg-gray-700 rounded w-5/6" />
        <div className="h-3 bg-gray-700 rounded w-2/3" />
      </div>
    );
  }

  if (type === "list") {
    return (
      <div className={clsx("space-y-3 animate-pulse", className)}>
        {Array.from({ length: lines }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 p-4 rounded-lg bg-gray-800/50">
            <div className="w-10 h-10 bg-gray-700 rounded-full" />
            <div className="flex-1 space-y-2">
              <div className="h-3 bg-gray-700 rounded w-1/4" />
              <div className="h-2 bg-gray-700 rounded w-3/4" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (type === "avatar") {
    return (
      <div className={clsx("animate-pulse", className)}>
        <div className="w-16 h-16 bg-gray-700 rounded-full" />
      </div>
    );
  }

  return (
    <div className={clsx("space-y-2 animate-pulse", className)}>
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className={clsx(
            "h-3 bg-gray-700 rounded",
            i === lines - 1 ? "w-2/3" : "w-full"
          )}
        />
      ))}
    </div>
  );
}
