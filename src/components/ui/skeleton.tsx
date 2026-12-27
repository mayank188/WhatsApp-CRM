"use client";
import * as React from "react";
import { cn } from "@/lib/utils";

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {}

const Skeleton = React.forwardRef<HTMLDivElement, SkeletonProps>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("animate-pulse rounded-md bg-surface", className)} {...props} />
  ),
);
Skeleton.displayName = "Skeleton";

const SkeletonCircle = React.forwardRef<HTMLDivElement, SkeletonProps>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("animate-pulse rounded-full bg-surface", className)} {...props} />
  ),
);
SkeletonCircle.displayName = "SkeletonCircle";

const SkeletonText = React.forwardRef<HTMLDivElement, SkeletonProps>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("animate-pulse rounded-md bg-surface h-4 w-full", className)} {...props} />
  ),
);
SkeletonText.displayName = "SkeletonText";

export { Skeleton, SkeletonCircle, SkeletonText };
