"use client";

import * as React from "react";
import { Droplet, Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

export function WaterTracker({
  intake,
  target,
}: {
  intake: number;
  target: number;
}) {
  const [value, setValue] = React.useState(intake);
  const pct = Math.min(Math.round((value / target) * 100), 100);
  const step = 250;

  return (
    <div className="rounded-2xl border border-border/60 bg-card p-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="rounded-xl bg-[hsl(var(--accent)/0.12)] p-2 text-accent">
            <Droplet className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-medium">Water Intake</p>
            <p className="text-xs text-muted-foreground">Stay hydrated 💧</p>
          </div>
        </div>
        <span className="font-display text-lg font-bold">
          {value}
          <span className="text-sm font-normal text-muted-foreground">
            /{target} ml
          </span>
        </span>
      </div>

      <Progress value={pct} className="mt-4" />

      <div className="mt-4 flex items-center justify-between">
        <Button
          variant="outline"
          size="icon"
          onClick={() => setValue((v) => Math.max(0, v - step))}
        >
          <Minus className="h-4 w-4" />
        </Button>
        <p className="text-xs text-muted-foreground">
          {pct >= 100 ? "Goal reached! 🎉" : `${100 - pct}% to go`}
        </p>
        <Button
          variant="outline"
          size="icon"
          onClick={() => setValue((v) => v + step)}
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
