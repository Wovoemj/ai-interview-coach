import { cn } from "@/lib/utils";
import { ReactNode } from "react";

interface BadgeProps {
  children: ReactNode;
  variant?: "default" | "primary" | "secondary" | "success" | "warning" | "danger" | "outline";
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function Badge({
  children,
  variant = "default",
  size = "sm",
  className,
}: BadgeProps) {
  const baseClasses = "inline-flex items-center font-medium rounded-full";
  
  const variantClasses = {
    default: "bg-[#1e293b] text-gray-300 border border-[#334155]",
    primary: "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 shadow-sm shadow-indigo-500/10",
    secondary: "bg-gray-500/20 text-gray-300 border border-gray-500/30",
    success: "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 shadow-sm shadow-emerald-500/10",
    warning: "bg-amber-500/20 text-amber-300 border border-amber-500/30 shadow-sm shadow-amber-500/10",
    danger: "bg-red-500/20 text-red-300 border border-red-500/30 shadow-sm shadow-red-500/10",
    outline: "bg-transparent text-gray-400 border border-[#334155]",
  };
  
  const sizeClasses = {
    sm: "px-2 py-1 text-[10px]",
    md: "px-3 py-1.5 text-xs",
    lg: "px-4 py-2 text-sm",
  };

  return (
    <span
      className={cn(
        baseClasses,
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
    >
      {children}
    </span>
  );
}

interface StatusBadgeProps {
  status: "active" | "inactive" | "pending" | "completed" | "failed";
  children: ReactNode;
  className?: string;
}

export function StatusBadge({ status, children, className }: StatusBadgeProps) {
  const statusClasses = {
    active: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
    inactive: "bg-gray-500/20 text-gray-400 border-gray-500/30",
    pending: "bg-amber-500/20 text-amber-400 border-amber-500/30",
    completed: "bg-blue-500/20 text-blue-400 border-blue-500/30",
    failed: "bg-red-500/20 text-red-400 border-red-500/30",
  };

  return (
    <Badge
      variant="outline"
      className={cn(statusClasses[status], className)}
    >
      {children}
    </Badge>
  );
}