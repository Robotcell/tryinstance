"use client";

import { cn } from "@/lib/utils";

interface CircularProgressProps {
  value: number;
  size?: number;
  strokeWidth?: number;
  className?: string;
}

export function CircularProgress({
  value,
  size = 60,
  strokeWidth = 5,
  className,
}: CircularProgressProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (value / 100) * circumference;

  return (
    <div className={cn("relative flex items-center justify-center", className)} style={{ width: size, height: size }}>
      {/* Background Circle */}
      <svg className="transform -rotate-90 w-full h-full" style={{ filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.05))' }}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          fill="transparent"
          className="text-slate-100"
        />
        {/* Progress Circle with gradient effect */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          fill="transparent"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className={cn(
            "transition-all duration-1000 ease-out",
            value >= 80 ? "text-emerald-500" : value >= 50 ? "text-amber-500" : "text-red-500"
          )}
          style={{
            filter: value >= 80
              ? 'drop-shadow(0 0 4px rgba(16, 185, 129, 0.4))'
              : value >= 50
                ? 'drop-shadow(0 0 4px rgba(245, 158, 11, 0.4))'
                : 'drop-shadow(0 0 4px rgba(239, 68, 68, 0.4))'
          }}
        />
      </svg>
      {/* Percentage Text */}
      <span className={cn(
        "absolute text-xs sm:text-sm font-bold tracking-tight",
        value >= 80 ? "text-emerald-600" : value >= 50 ? "text-amber-600" : "text-red-600"
      )}>
        {Math.round(value)}
      </span>
    </div>
  );
}

