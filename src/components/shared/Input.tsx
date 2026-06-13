import { cn } from "@/lib/utils";
import { InputHTMLAttributes, TextareaHTMLAttributes, forwardRef, ReactNode } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  icon?: ReactNode;
  iconPosition?: "left" | "right";
  fullWidth?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helperText, icon, iconPosition = "left", fullWidth = true, className, ...props }, ref) => {
    const baseClasses = "block w-full rounded-xl border bg-[#111827] text-gray-200 placeholder-gray-500 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#0a0a0f]";
    
    const stateClasses = error
      ? "border-red-500 focus:border-red-500 focus:ring-red-500"
      : "border-[#1e293b] hover:border-[#334155] focus:border-indigo-500 focus:ring-indigo-500";
    
    const sizeClasses = "px-4 py-3 text-sm";
    
    const iconClasses = icon
      ? iconPosition === "left"
        ? "pl-11"
        : "pr-11"
      : "";
    
    const widthClasses = fullWidth ? "w-full" : "";

    return (
      <div className={cn("space-y-2", widthClasses)}>
        {label && (
          <label className="block text-sm font-medium text-gray-300">
            {label}
          </label>
        )}
        
        <div className="relative">
          {icon && iconPosition === "left" && (
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500">
              {icon}
            </div>
          )}
          
          <input
            ref={ref}
            className={cn(
              baseClasses,
              stateClasses,
              sizeClasses,
              iconClasses,
              className
            )}
            {...props}
          />
          
          {icon && iconPosition === "right" && (
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-gray-500">
              {icon}
            </div>
          )}
        </div>
        
        {(error || helperText) && (
          <p className={cn(
            "text-sm",
            error ? "text-red-400" : "text-gray-500"
          )}>
            {error || helperText}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
  fullWidth?: boolean;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, helperText, fullWidth = true, className, ...props }, ref) => {
    const baseClasses = "block w-full rounded-xl border bg-[#111827] text-gray-200 placeholder-gray-500 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#0a0a0f] resize-none";
    
    const stateClasses = error
      ? "border-red-500 focus:border-red-500 focus:ring-red-500"
      : "border-[#1e293b] hover:border-[#334155] focus:border-indigo-500 focus:ring-indigo-500";
    
    const sizeClasses = "px-4 py-3 text-sm";
    
    const widthClasses = fullWidth ? "w-full" : "";

    return (
      <div className={cn("space-y-2", widthClasses)}>
        {label && (
          <label className="block text-sm font-medium text-gray-300">
            {label}
          </label>
        )}
        
        <textarea
          ref={ref}
          className={cn(
            baseClasses,
            stateClasses,
            sizeClasses,
            className
          )}
          {...props}
        />
        
        {(error || helperText) && (
          <p className={cn(
            "text-sm",
            error ? "text-red-400" : "text-gray-500"
          )}>
            {error || helperText}
          </p>
        )}
      </div>
    );
  }
);

Textarea.displayName = "Textarea";