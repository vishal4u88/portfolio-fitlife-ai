import { Target } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

interface GoalItem {
  label: string;
  current: number;
  target: number;
  unit: string;
}

export function GoalsCard({ goals }: { goals: GoalItem[] }) {
  return (
    <Card className="p-5">
      <div className="flex items-center gap-2">
        <div className="rounded-xl bg-primary/10 p-2 text-primary">
          <Target className="h-5 w-5" />
        </div>
        <p className="text-sm font-medium">Today&apos;s Goals</p>
      </div>

      <div className="mt-4 space-y-4">
        {goals.map((g) => {
          const pct = Math.min(
            Math.round((g.current / g.target) * 100) || 0,
            100
          );
          return (
            <div key={g.label}>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">{g.label}</span>
                <span className="font-medium">
                  {g.current}
                  {g.unit && <span className="text-muted-foreground"> {g.unit}</span>}
                  <span className="text-muted-foreground"> / {g.target}</span>
                </span>
              </div>
              <Progress value={pct} className="mt-1.5" />
            </div>
          );
        })}
      </div>
    </Card>
  );
}
