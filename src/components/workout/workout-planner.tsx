"use client";

import * as React from "react";
import { motion } from "framer-motion";
import {
  Clock,
  Dumbbell,
  Loader2,
  Repeat,
  Save,
  Sparkles,
  Timer,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/components/ui/use-toast";
import {
  ACTIVITY_LABELS,
  GOAL_LABELS,
  LEVEL_LABELS,
} from "@/lib/constants";
import type { WorkoutPlanContent } from "@/lib/types";

type Goal = "WEIGHT_LOSS" | "MUSCLE_GAIN" | "STRENGTH" | "ENDURANCE" | "MAINTAIN";
type Level = "BEGINNER" | "INTERMEDIATE" | "ADVANCED";

export function WorkoutPlanner({
  defaults,
}: {
  defaults: {
    goal: Goal;
    level: Level;
    age: number;
    weightKg: number;
    heightCm: number;
    daysPerWeek: number;
  };
}) {
  const [loading, setLoading] = React.useState(false);
  const [plan, setPlan] = React.useState<WorkoutPlanContent | null>(null);
  const [form, setForm] = React.useState({
    goal: defaults.goal,
    level: defaults.level,
    age: String(defaults.age || 28),
    weightKg: String(defaults.weightKg || 80),
    heightCm: String(defaults.heightCm || 175),
    daysPerWeek: String(defaults.daysPerWeek || 4),
    durationWeeks: "8",
    equipment: "Full gym",
    limitations: "",
  });

  const set = (k: keyof typeof form, v: string) =>
    setForm((f) => ({ ...f, [k]: v }));

  async function generate() {
    setLoading(true);
    try {
      const res = await fetch("/api/ai/workout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          goal: form.goal,
          level: form.level,
          age: Number(form.age),
          weightKg: Number(form.weightKg),
          heightCm: Number(form.heightCm),
          daysPerWeek: Number(form.daysPerWeek),
          durationWeeks: Number(form.durationWeeks),
          equipment: form.equipment,
          limitations: form.limitations,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success)
        throw new Error(json.error || "Generation failed");
      setPlan(json.data.plan);
      toast({ title: "Workout plan ready!", description: "Saved to your account." });
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Couldn't generate plan",
        description: err instanceof Error ? err.message : "Try again.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
      {/* Form */}
      <Card className="h-fit">
        <CardHeader>
          <CardTitle className="text-lg">Plan settings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label>Goal</Label>
            <Select value={form.goal} onValueChange={(v) => set("goal", v)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(GOAL_LABELS) as Goal[]).map((g) => (
                  <SelectItem key={g} value={g}>
                    {GOAL_LABELS[g]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label>Experience</Label>
            <Select value={form.level} onValueChange={(v) => set("level", v)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(LEVEL_LABELS) as Level[]).map((l) => (
                  <SelectItem key={l} value={l}>
                    {LEVEL_LABELS[l]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="space-y-1.5">
              <Label htmlFor="age">Age</Label>
              <Input id="age" type="number" value={form.age} onChange={(e) => set("age", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="w">Weight</Label>
              <Input id="w" type="number" value={form.weightKg} onChange={(e) => set("weightKg", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="h">Height</Label>
              <Input id="h" type="number" value={form.heightCm} onChange={(e) => set("heightCm", e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1.5">
              <Label>Days/week</Label>
              <Select value={form.daysPerWeek} onValueChange={(v) => set("daysPerWeek", v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[2, 3, 4, 5, 6].map((n) => (
                    <SelectItem key={n} value={String(n)}>
                      {n}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="dur">Weeks</Label>
              <Input id="dur" type="number" value={form.durationWeeks} onChange={(e) => set("durationWeeks", e.target.value)} />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="eq">Equipment</Label>
            <Input id="eq" value={form.equipment} onChange={(e) => set("equipment", e.target.value)} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="lim">Limitations (optional)</Label>
            <Input id="lim" placeholder="e.g. bad knee" value={form.limitations} onChange={(e) => set("limitations", e.target.value)} />
          </div>

          <Button variant="gradient" className="w-full" onClick={generate} disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            Generate plan
          </Button>
        </CardContent>
      </Card>

      {/* Result */}
      <div>
        {!plan ? (
          <div className="flex h-full min-h-[400px] flex-col items-center justify-center rounded-2xl border border-dashed border-border/60 p-10 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Dumbbell className="h-8 w-8" />
            </div>
            <h3 className="mt-4 font-display text-xl font-semibold">
              Your AI workout plan appears here
            </h3>
            <p className="mt-2 max-w-sm text-sm text-muted-foreground">
              Set your goal and experience, then hit generate. We&apos;ll build a
              full program with sets, reps and rest times.
            </p>
          </div>
        ) : (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{plan.summary}</CardTitle>
                  <Button variant="outline" size="sm">
                    <Save className="h-4 w-4" /> Save
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue={String(plan.days[0]?.day)}>
                  <TabsList className="flex-wrap">
                    {plan.days.map((d) => (
                      <TabsTrigger key={d.day} value={String(d.day)}>
                        Day {d.day}
                      </TabsTrigger>
                    ))}
                  </TabsList>
                  {plan.days.map((d) => (
                    <TabsContent key={d.day} value={String(d.day)}>
                      <div className="mb-3 flex items-center gap-2">
                        <Badge variant="accent">{d.focus}</Badge>
                      </div>
                      <div className="overflow-hidden rounded-xl border border-border/60">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="bg-muted/40 text-left text-xs uppercase text-muted-foreground">
                              <th className="p-3 font-medium">Exercise</th>
                              <th className="p-3 text-center font-medium">
                                <Repeat className="mx-auto h-3.5 w-3.5" /> Sets
                              </th>
                              <th className="p-3 text-center font-medium">Reps</th>
                              <th className="p-3 text-center font-medium">
                                <Timer className="mx-auto h-3.5 w-3.5" /> Rest
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {d.exercises.map((ex, i) => (
                              <tr
                                key={i}
                                className="border-t border-border/40 last:border-0"
                              >
                                <td className="p-3 font-medium">{ex.name}</td>
                                <td className="p-3 text-center">{ex.sets}</td>
                                <td className="p-3 text-center">{ex.reps}</td>
                                <td className="p-3 text-center">
                                  {Math.floor(ex.restSec / 60)}:
                                  {String(ex.restSec % 60).padStart(2, "0")}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </TabsContent>
                  ))}
                </Tabs>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>
    </div>
  );
}
