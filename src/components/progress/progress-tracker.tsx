"use client";

import * as React from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Plus, Sparkles, TrendingDown, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { toast } from "@/components/ui/use-toast";
import { analyzeProgress } from "@/lib/ai/engines";

interface Log {
  date: string;
  weightKg?: number | null;
  bodyFatPct?: number | null;
  caloriesConsumed?: number | null;
  caloriesBurned?: number | null;
  workoutsCompleted?: number;
  waterIntakeMl?: number;
}

export function ProgressTracker({
  initialLogs,
  currentWeight,
  targetWeight,
}: {
  initialLogs: Log[];
  currentWeight: number;
  targetWeight: number;
}) {
  const [logs, setLogs] = React.useState<Log[]>(initialLogs);
  const [adding, setAdding] = React.useState(false);
  const [form, setForm] = React.useState({
    date: new Date().toISOString().slice(0, 10),
    weightKg: String(currentWeight || ""),
    bodyFatPct: "",
    caloriesConsumed: "",
    workoutsCompleted: "1",
    waterIntakeMl: "0",
  });

  const chartData = React.useMemo(
    () =>
      [...logs]
        .sort((a, b) => a.date.localeCompare(b.date))
        .map((l) => ({
          date: new Date(l.date).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          }),
          weight: l.weightKg ?? null,
          bodyFat: l.bodyFatPct ?? null,
          calories: l.caloriesConsumed ?? 0,
        })),
    [logs]
  );

  const analysis = React.useMemo(
    () =>
      analyzeProgress(
        logs.map((l) => ({
          date: l.date,
          weightKg: l.weightKg,
          bodyFatPct: l.bodyFatPct,
          caloriesConsumed: l.caloriesConsumed,
          workoutsCompleted: l.workoutsCompleted ?? 0,
        }))
      ),
    [logs]
  );

  async function save() {
    try {
      const res = await fetch("/api/progress", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          date: form.date,
          weightKg: form.weightKg ? Number(form.weightKg) : undefined,
          bodyFatPct: form.bodyFatPct ? Number(form.bodyFatPct) : undefined,
          caloriesConsumed: form.caloriesConsumed
            ? Number(form.caloriesConsumed)
            : undefined,
          workoutsCompleted: Number(form.workoutsCompleted),
          waterIntakeMl: Number(form.waterIntakeMl),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success)
        throw new Error(json.error || "Save failed");
      setLogs((prev) => {
        const next = prev.filter((l) => l.date !== form.date);
        return [...next, mapLog(json.data)];
      });
      toast({ title: "Progress logged! 🎉" });
      setAdding(false);
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Couldn't save",
        description: err instanceof Error ? err.message : "Try again.",
      });
    }
  }

  const toGo = Math.round((currentWeight - targetWeight) * 10) / 10;
  const pctToGoal =
    targetWeight > 0
      ? Math.max(
          0,
          Math.min(
            100,
            Math.round(
              (1 - Math.abs(toGo) / Math.max(currentWeight, 1)) * 100
            )
          )
        )
      : 0;

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <p className="text-sm text-muted-foreground">Current weight</p>
          <p className="mt-1 font-display text-2xl font-bold">
            {currentWeight.toFixed(1)}
            <span className="ml-1 text-sm font-normal text-muted-foreground">
              kg
            </span>
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Target {targetWeight.toFixed(1)} kg ·{" "}
            {toGo <= 0 ? "reached!" : `${toGo} kg to go`}
          </p>
          <Progress value={pctToGoal} className="mt-3" />
        </Card>
        <Card className="p-5">
          <p className="text-sm text-muted-foreground">Trend</p>
          <p className="mt-1 flex items-center gap-2 font-display text-2xl font-bold">
            {analysis.trend === "down" ? (
              <TrendingDown className="h-6 w-6 text-success" />
            ) : analysis.trend === "up" ? (
              <TrendingUp className="h-6 w-6 text-destructive" />
            ) : (
              <span className="text-muted-foreground">—</span>
            )}
            {analysis.weightChangeKg > 0 ? "+" : ""}
            {analysis.weightChangeKg} kg
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            over selected period
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-muted-foreground">Avg workouts</p>
          <p className="mt-1 font-display text-2xl font-bold">
            {analysis.avgWorkouts.toFixed(1)}
            <span className="ml-1 text-sm font-normal text-muted-foreground">
              /wk
            </span>
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            consistency matters
          </p>
        </Card>
      </div>

      {/* AI insight */}
      <div className="flex gap-3 rounded-2xl border border-primary/30 bg-primary/5 p-5">
        <div className="rounded-xl bg-primary/15 p-2 text-primary">
          <Sparkles className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm font-semibold">AI Progress Insight</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {analysis.insight}
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Weight &amp; Body Fat</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={chartData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="hsl(var(--border))"
                  vertical={false}
                />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                  tickLine={false}
                  axisLine={false}
                  minTickGap={24}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                  tickLine={false}
                  axisLine={false}
                  width={36}
                />
                <Tooltip
                  contentStyle={{
                    background: "hsl(var(--popover))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="weight"
                  stroke="hsl(var(--primary))"
                  strokeWidth={2.5}
                  dot={false}
                  name="Weight"
                />
                <Line
                  type="monotone"
                  dataKey="bodyFat"
                  stroke="hsl(var(--accent))"
                  strokeWidth={2}
                  dot={false}
                  name="Body fat %"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Calories Consumed</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="cal" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="5%"
                      stopColor="hsl(var(--warning))"
                      stopOpacity={0.4}
                    />
                    <stop
                      offset="95%"
                      stopColor="hsl(var(--warning))"
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="hsl(var(--border))"
                  vertical={false}
                />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                  tickLine={false}
                  axisLine={false}
                  minTickGap={24}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                  tickLine={false}
                  axisLine={false}
                  width={36}
                />
                <Tooltip
                  contentStyle={{
                    background: "hsl(var(--popover))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="calories"
                  stroke="hsl(var(--warning))"
                  strokeWidth={2}
                  fill="url(#cal)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Log list + add */}
      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle className="text-base">Recent logs</CardTitle>
          <Button
            size="sm"
            variant="gradient"
            onClick={() => setAdding((v) => !v)}
          >
            <Plus className="h-4 w-4" /> Add entry
          </Button>
        </CardHeader>
        <CardContent>
          {adding && (
            <div className="mb-4 grid gap-3 rounded-xl border border-border/60 p-4 sm:grid-cols-3 lg:grid-cols-6">
              <div className="space-y-1.5">
                <Label>Date</Label>
                <Input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Weight (kg)</Label>
                <Input
                  type="number"
                  value={form.weightKg}
                  onChange={(e) => setForm({ ...form, weightKg: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Body fat %</Label>
                <Input
                  type="number"
                  value={form.bodyFatPct}
                  onChange={(e) =>
                    setForm({ ...form, bodyFatPct: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>Calories</Label>
                <Input
                  type="number"
                  value={form.caloriesConsumed}
                  onChange={(e) =>
                    setForm({ ...form, caloriesConsumed: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>Workouts</Label>
                <Input
                  type="number"
                  value={form.workoutsCompleted}
                  onChange={(e) =>
                    setForm({ ...form, workoutsCompleted: e.target.value })
                  }
                />
              </div>
              <div className="flex items-end">
                <Button className="w-full" onClick={save}>
                  Save
                </Button>
              </div>
            </div>
          )}

          <div className="space-y-2">
            {[...logs]
              .sort((a, b) => b.date.localeCompare(a.date))
              .slice(0, 8)
              .map((l, i) => (
                <div
                  key={i}
                  className="flex flex-wrap items-center gap-2 rounded-lg border border-border/40 px-3 py-2.5 text-sm"
                >
                  <span className="w-20 text-muted-foreground">
                    {new Date(l.date).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                  {l.weightKg != null && (
                    <Badge variant="secondary">{l.weightKg} kg</Badge>
                  )}
                  {l.bodyFatPct != null && (
                    <Badge variant="accent">{l.bodyFatPct}% bf</Badge>
                  )}
                  {l.caloriesConsumed != null && (
                    <Badge variant="warning">{l.caloriesConsumed} kcal</Badge>
                  )}
                  {l.workoutsCompleted ? (
                    <Badge variant="success">{l.workoutsCompleted} workout</Badge>
                  ) : null}
                </div>
              ))}
            {logs.length === 0 && (
              <p className="py-6 text-center text-sm text-muted-foreground">
                No entries yet. Add your first weigh-in above.
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function mapLog(l: {
  date: string | Date;
  weightKg?: number | null;
  bodyFatPct?: number | null;
  caloriesConsumed?: number | null;
  caloriesBurned?: number | null;
  workoutsCompleted?: number;
  waterIntakeMl?: number;
}): Log {
  return {
    date: new Date(l.date).toISOString().slice(0, 10),
    weightKg: l.weightKg,
    bodyFatPct: l.bodyFatPct,
    caloriesConsumed: l.caloriesConsumed,
    caloriesBurned: l.caloriesBurned,
    workoutsCompleted: l.workoutsCompleted,
    waterIntakeMl: l.waterIntakeMl,
  };
}
