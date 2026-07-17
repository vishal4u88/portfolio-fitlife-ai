"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Apple, Beef, Cookie, Loader2, Salad, Sparkles, Utensils } from "lucide-react";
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/components/ui/use-toast";
import { DIET_LABELS, GOAL_LABELS } from "@/lib/constants";
import type { DietPlanContent } from "@/lib/types";

type Goal = "WEIGHT_LOSS" | "MUSCLE_GAIN" | "STRENGTH" | "ENDURANCE" | "MAINTAIN";
type Diet = "VEGETARIAN" | "VEGAN" | "NON_VEG" | "KETO";

const MEAL_ICON: Record<string, React.ElementType> = {
  BREAKFAST: Cookie,
  LUNCH: Salad,
  SNACK: Apple,
  DINNER: Utensils,
};

export function DietPlanner({
  defaults,
}: {
  defaults: { goal: Goal; targetCalories: number; weightKg: number; heightCm: number; age: number };
}) {
  const [loading, setLoading] = React.useState(false);
  const [plan, setPlan] = React.useState<
    (DietPlanContent & { totals: { calories: number; proteinG: number; carbsG: number; fatG: number } }) | null
  >(null);

  const [form, setForm] = React.useState({
    goal: defaults.goal,
    dietType: "NON_VEG" as Diet,
    targetCalories: String(defaults.targetCalories || 2000),
    weightKg: String(defaults.weightKg || 80),
    heightCm: String(defaults.heightCm || 175),
    age: String(defaults.age || 28),
    allergies: "",
    mealsPerDay: "4",
  });

  const set = (k: keyof typeof form, v: string) =>
    setForm((f) => ({ ...f, [k]: v }));

  async function generate() {
    setLoading(true);
    try {
      const res = await fetch("/api/ai/diet", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          goal: form.goal,
          dietType: form.dietType,
          targetCalories: Number(form.targetCalories),
          weightKg: Number(form.weightKg),
          heightCm: Number(form.heightCm),
          age: Number(form.age),
          allergies: form.allergies,
          mealsPerDay: Number(form.mealsPerDay),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success)
        throw new Error(json.error || "Generation failed");
      setPlan({ ...json.data.plan, totals: json.data.totals });
      toast({ title: "Meal plan ready! 🍽️", description: "Saved to your account." });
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
      <Card className="h-fit">
        <CardHeader>
          <CardTitle className="text-lg">Diet settings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label>Diet type</Label>
            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(DIET_LABELS) as Diet[]).map((dt) => (
                <button
                  key={dt}
                  type="button"
                  onClick={() => set("dietType", dt)}
                  className={
                    "rounded-lg border px-3 py-2.5 text-sm font-medium transition-colors " +
                    (form.dietType === dt
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border/60 hover:bg-muted")
                  }
                >
                  {DIET_LABELS[dt]}
                </button>
              ))}
            </div>
          </div>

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

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1.5">
              <Label htmlFor="cal">Target kcal</Label>
              <Input id="cal" type="number" value={form.targetCalories} onChange={(e) => set("targetCalories", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Meals/day</Label>
              <Select value={form.mealsPerDay} onValueChange={(v) => set("mealsPerDay", v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[3, 4, 5, 6].map((n) => (
                    <SelectItem key={n} value={String(n)}>
                      {n}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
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

          <div className="space-y-1.5">
            <Label htmlFor="al">Allergies (optional)</Label>
            <Input id="al" placeholder="e.g. nuts, dairy" value={form.allergies} onChange={(e) => set("allergies", e.target.value)} />
          </div>

          <Button variant="gradient" className="w-full" onClick={generate} disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            Generate meal plan
          </Button>
        </CardContent>
      </Card>

      <div>
        {!plan ? (
          <div className="flex h-full min-h-[400px] flex-col items-center justify-center rounded-2xl border border-dashed border-border/60 p-10 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-success/10 text-success">
              <Salad className="h-8 w-8" />
            </div>
            <h3 className="mt-4 font-display text-xl font-semibold">
              Your AI meal plan appears here
            </h3>
            <p className="mt-2 max-w-sm text-sm text-muted-foreground">
              Choose a diet type and goal — we&apos;ll generate full days of
              meals with calories and macros.
            </p>
          </div>
        ) : (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">{plan.summary}</CardTitle>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Badge variant="warning">{plan.totals.calories} kcal</Badge>
                  <Badge variant="success">P {plan.totals.proteinG}g</Badge>
                  <Badge>C {plan.totals.carbsG}g</Badge>
                  <Badge variant="accent">F {plan.totals.fatG}g</Badge>
                </div>
              </CardHeader>
            </Card>

            <div className="grid gap-4 md:grid-cols-2">
              {plan.meals.map((m, i) => {
                const Icon = MEAL_ICON[m.type] ?? Utensils;
                return (
                  <Card key={i} className="hover-lift">
                    <CardHeader className="flex-row items-center gap-3 space-y-0">
                      <div className="rounded-xl bg-primary/10 p-2 text-primary">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-wide text-muted-foreground">
                          {m.type}
                        </p>
                        <CardTitle className="text-base">{m.name}</CardTitle>
                      </div>
                      <Badge variant="warning" className="ml-auto">
                        {m.calories} kcal
                      </Badge>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-1.5 text-sm">
                        {m.items.map((it, j) => (
                          <li key={j} className="flex items-center justify-between">
                            <span className="flex items-center gap-2">
                              <Beef className="h-3.5 w-3.5 text-muted-foreground" />
                              {it.name}
                            </span>
                            <span className="text-muted-foreground">{it.qty}</span>
                          </li>
                        ))}
                      </ul>
                      <div className="mt-3 flex gap-3 border-t border-border/40 pt-3 text-xs text-muted-foreground">
                        <span>Protein {m.proteinG}g</span>
                        <span>Carbs {m.carbsG}g</span>
                        <span>Fat {m.fatG}g</span>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
