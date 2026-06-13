import { cn } from "@/lib/utils";
import { ReactNode, useState } from "react";

interface TabsProps {
  children: ReactNode;
  defaultValue?: string;
  value?: string;
  onChange?: (value: string) => void;
  className?: string;
}

export function Tabs({
  children,
  defaultValue,
  value,
  onChange,
  className,
}: TabsProps) {
  const [internalValue, setInternalValue] = useState(defaultValue || "");
  
  const currentValue = value !== undefined ? value : internalValue;
  
  const handleChange = (newValue: string) => {
    if (value === undefined) {
      setInternalValue(newValue);
    }
    onChange?.(newValue);
  };

  return (
    <div className={cn("w-full", className)}>
      {children}
    </div>
  );
}

interface TabsListProps {
  children: ReactNode;
  className?: string;
}

export function TabsList({ children, className }: TabsListProps) {
  return (
    <div
      className={cn(
        "flex border-b border-[#1e293b] mb-6",
        className
      )}
      role="tablist"
    >
      {children}
    </div>
  );
}

interface TabsTriggerProps {
  children: ReactNode;
  value: string;
  disabled?: boolean;
  className?: string;
}

export function TabsTrigger({
  children,
  value,
  disabled = false,
  className,
}: TabsTriggerProps) {
  // This is a simplified version - in a real implementation,
  // you'd need to connect this to the Tabs context
  const isActive = false; // This would come from context
  
  return (
    <button
      className={cn(
        "px-4 py-3 text-sm font-medium border-b-2 transition-all duration-200",
        isActive
          ? "border-indigo-500 text-indigo-400"
          : "border-transparent text-gray-400 hover:text-gray-200 hover:border-gray-600",
        disabled && "opacity-50 cursor-not-allowed",
        className
      )}
      role="tab"
      aria-selected={isActive}
      disabled={disabled}
    >
      {children}
    </button>
  );
}

interface TabsContentProps {
  children: ReactNode;
  value: string;
  className?: string;
}

export function TabsContent({
  children,
  value,
  className,
}: TabsContentProps) {
  // This is a simplified version - in a real implementation,
  // you'd need to connect this to the Tabs context
  const isActive = false; // This would come from context
  
  if (!isActive) return null;
  
  return (
    <div
      className={cn("mt-4", className)}
      role="tabpanel"
    >
      {children}
    </div>
  );
}

// A more practical implementation using a simple state-based approach
interface SimpleTabsProps {
  tabs: {
    id: string;
    label: string;
    content: ReactNode;
    disabled?: boolean;
  }[];
  defaultTab?: string;
  className?: string;
}

export function SimpleTabs({
  tabs,
  defaultTab,
  className,
}: SimpleTabsProps) {
  const [activeTab, setActiveTab] = useState(defaultTab || tabs[0]?.id || "");
  
  const activeContent = tabs.find(tab => tab.id === activeTab)?.content;

  return (
    <div className={cn("w-full", className)}>
      {/* Tab list */}
      <div className="flex border-b border-[#1e293b] mb-6 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={cn(
              "px-4 py-3 text-sm font-medium border-b-2 transition-all duration-200 whitespace-nowrap",
              activeTab === tab.id
                ? "border-indigo-500 text-indigo-400"
                : "border-transparent text-gray-400 hover:text-gray-200 hover:border-gray-600",
              tab.disabled && "opacity-50 cursor-not-allowed"
            )}
            onClick={() => !tab.disabled && setActiveTab(tab.id)}
            role="tab"
            aria-selected={activeTab === tab.id}
            disabled={tab.disabled}
          >
            {tab.label}
          </button>
        ))}
      </div>
      
      {/* Tab content */}
      <div role="tabpanel">
        {activeContent}
      </div>
    </div>
  );
}

interface VerticalTabsProps {
  tabs: {
    id: string;
    label: string;
    icon?: ReactNode;
    content: ReactNode;
    disabled?: boolean;
  }[];
  defaultTab?: string;
  className?: string;
}

export function VerticalTabs({
  tabs,
  defaultTab,
  className,
}: VerticalTabsProps) {
  const [activeTab, setActiveTab] = useState(defaultTab || tabs[0]?.id || "");
  
  const activeContent = tabs.find(tab => tab.id === activeTab)?.content;

  return (
    <div className={cn("flex gap-6", className)}>
      {/* Tab list */}
      <div className="flex flex-col gap-1 min-w-[200px]">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={cn(
              "flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 text-left",
              activeTab === tab.id
                ? "bg-indigo-500/15 text-indigo-400 shadow-sm shadow-indigo-500/10"
                : "text-gray-400 hover:text-gray-200 hover:bg-[#1e293b]",
              tab.disabled && "opacity-50 cursor-not-allowed"
            )}
            onClick={() => !tab.disabled && setActiveTab(tab.id)}
            role="tab"
            aria-selected={activeTab === tab.id}
            disabled={tab.disabled}
          >
            {tab.icon && (
              <span className="w-5 h-5">
                {tab.icon}
              </span>
            )}
            {tab.label}
          </button>
        ))}
      </div>
      
      {/* Tab content */}
      <div className="flex-1" role="tabpanel">
        {activeContent}
      </div>
    </div>
  );
}