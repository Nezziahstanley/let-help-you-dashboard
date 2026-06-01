"use client";

import * as React from "react";
import * as RechartsPrimitive from "recharts";
import { cn } from "@/lib/utils";

export type ChartConfig = {
  [k in string]: {
    label?: React.ReactNode;
    icon?: React.ComponentType;
    color?: string;
  };
};

export function ChartContainer({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
  config: ChartConfig;
}) {
  return (
    <div className={cn("flex aspect-video justify-center text-xs", className)}>
      <RechartsPrimitive.ResponsiveContainer>
        {children as any}
      </RechartsPrimitive.ResponsiveContainer>
    </div>
  );
}

export const ChartTooltip = RechartsPrimitive.Tooltip;

export function ChartTooltipContent({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border bg-background p-2 shadow-sm">
      <div className="grid grid-cols-2 gap-2">
        <div className="flex flex-col">
          <span className="text-[0.70rem] uppercase text-muted-foreground">
            {label}
          </span>
          <span className="font-bold text-muted-foreground">
            {payload[0].value}
          </span>
        </div>
      </div>
    </div>
  );
}

export const ChartLegend = RechartsPrimitive.Legend;
export const ChartLegendContent = () => null;
export const ChartStyle = () => null;