import { Flame } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function StreakCard({
  streak,
  longest,
}: {
  streak: number;
  longest: number;
}) {
  // Render a 7-day mini grid
  const days = Array.from({ length: 7 }, (_, i) => i < streak % 7 || streak >= 7);

  return (
    <Card className="relative overflow-hidden p-5">
      <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-warning/10 blur-2xl" />
      <div className="flex items-center gap-2">
        <div className="rounded-xl bg-warning/15 p-2 text-warning">
          <Flame className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm font-medium">Daily Streak</p>
          <p className="text-xs text-muted-foreground">
            Best: {longest} days
          </p>
        </div>
        <span className="ml-auto font-display text-3xl font-bold text-warning">
          {streak}
        </span>
      </div>

      <div className="mt-4 flex justify-between gap-1.5">
        {days.map((active, i) => (
          <div
            key={i}
            className={cn(
              "flex h-9 flex-1 items-center justify-center rounded-lg text-xs font-semibold",
              active
                ? "bg-brand-gradient text-white"
                : "bg-muted text-muted-foreground"
            )}
          >
            {["S", "M", "T", "W", "T", "F", "S"][i]}
          </div>
        ))}
      </div>
    </Card>
  );
}
