import { cn } from "@/lib/utils";
import { ReactNode, ButtonHTMLAttributes } from "react";
import { Loader2 } from "lucide-react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  icon?: ReactNode;
  iconPosition?: "left" | "right";
  fullWidth?: boolean;
}

export function Button({
  children,
  variant = "primary",
  size = "md",
  loading = false,
  icon,
  iconPosition = "left",
  fullWidth = false,
  className,
  disabled,
  ...props
}: ButtonProps) {
  const baseClasses = "inline-flex items-center justify-center font-medium rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#0a0a0f] disabled:opacity-50 disabled:cursor-not-allowed";
  
  const variantClasses = {
    primary: "bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-purple-500 text-white shadow-md shadow-indigo-500/25 hover:shadow-lg hover:shadow-indigo-500/40 focus:ring-indigo-500 hover:-translate-y-0.5",
    secondary: "bg-[#1e293b] hover:bg-[#334155] text-gray-200 border border-[#334155] hover:border-[#475569] focus:ring-gray-500 hover:shadow-md",
    outline: "bg-transparent hover:bg-white/5 text-gray-300 border border-[#334155] hover:border-indigo-500/30 hover:text-indigo-300 focus:ring-indigo-500",
    ghost: "bg-transparent hover:bg-white/5 text-gray-400 hover:text-gray-200 focus:ring-gray-500",
    danger: "bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white shadow-md shadow-red-500/25 hover:shadow-lg hover:shadow-red-500/40 focus:ring-red-500 hover:-translate-y-0.5",
  };
  
  const sizeClasses = {
    sm: "px-3 py-2 text-sm gap-1.5",
    md: "px-4 py-2.5 text-sm gap-2",
    lg: "px-6 py-3 text-base gap-2.5",
  };
  
  const widthClasses = fullWidth ? "w-full" : "";

  return (
    <button
      className={cn(
        baseClasses,
        variantClasses[variant],
        sizeClasses[size],
        widthClasses,
        className
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : (
        <>
          {icon && iconPosition === "left" && icon}
          {children}
          {icon && iconPosition === "right" && icon}
        </>
      )}
    </button>
  );
}

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: ReactNode;
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  tooltip?: string;
}

export function IconButton({
  icon,
  variant = "ghost",
  size = "md",
  loading = false,
  tooltip,
  className,
  disabled,
  ...props
}: IconButtonProps) {
  const baseClasses = "inline-flex items-center justify-center rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#0a0a0f] disabled:opacity-50 disabled:cursor-not-allowed";
  
  const variantClasses = {
    primary: "bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm shadow-indigo-500/20 hover:shadow-md hover:shadow-indigo-500/30 focus:ring-indigo-500",
    secondary: "bg-[#1e293b] hover:bg-[#334155] text-gray-200 border border-[#334155] hover:border-[#475569] focus:ring-gray-500",
    outline: "bg-transparent hover:bg-[#1e293b] text-gray-300 border border-[#334155] hover:border-[#475569] focus:ring-gray-500",
    ghost: "bg-transparent hover:bg-[#1e293b] text-gray-400 hover:text-gray-200 focus:ring-gray-500",
    danger: "bg-red-600 hover:bg-red-700 text-white shadow-sm shadow-red-500/20 hover:shadow-md hover:shadow-red-500/30 focus:ring-red-500",
  };
  
  const sizeClasses = {
    sm: "p-1.5",
    md: "p-2",
    lg: "p-2.5",
  };

  return (
    <button
      className={cn(
        baseClasses,
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
      disabled={disabled || loading}
      title={tooltip}
      {...props}
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : (
        icon
      )}
    </button>
  );
}