"use client";

import * as React from "react";
import {
  Award,
  Droplet,
  Flame,
  HeartPulse,
  Ruler,
  Sparkles,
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  bmiCategory,
  calcBmi,
  calcBodyFat,
  calcBmr,
  calcDailyCalories,
  calcTdee,
  calcWaterTarget,
} from "@/lib/calculators";
import { ACTIVITY_LABELS } from "@/lib/constants";

type Gender = "MALE" | "FEMALE" | "OTHER";
type Activity =
  | "SEDENTARY"
  | "LIGHT"
  | "MODERATE"
  | "ACTIVE"
  | "VERY_ACTIVE";
type Goal =
  | "WEIGHT_LOSS"
  | "MUSCLE_GAIN"
  | "STRENGTH"
  | "ENDURANCE"
  | "MAINTAIN";

const ACHIEVEMENTS = [
  { slug: "first-workout", name: "First Rep", desc: "Logged your first workout", icon: "dumbbell", earned: true },
  { slug: "streak-7", name: "Week Warrior", desc: "7-day streak", icon: "flame", earned: true },
  { slug: "streak-30", name: "Unstoppable", desc: "30-day streak", icon: "flame", earned: false },
  { slug: "lose-5", name: "5kg Down", desc: "Lost 5kg", icon: "trending-down", earned: true },
  { slug: "plan-10", name: "Planner Pro", desc: "Generated 10 plans", icon: "sparkles", earned: false },
  { slug: "water-100", name: "Hydrated", desc: "Hit water goal 100×", icon: "droplet", earned: true },
];

export function FitnessTools() {
  const [form, setForm] = React.useState({
    gender: "MALE" as Gender,
    age: "28",
    heightCm: "175",
    weightKg: "80",
    activity: "MODERATE" as Activity,
    goal: "WEIGHT_LOSS" as Goal,
  });

  const set = (k: keyof typeof form, v: string) =>
    setForm((f) => ({ ...f, [k]: v }));

  const age = Number(form.age);
  const h = Number(form.heightCm);
  const w = Number(form.weightKg);

  const bmi = h ? calcBmi(w, h) : 0;
  const bmr = calcBmr(w, h, age, form.gender);
  const tdee = calcTdee(bmr, form.activity);
  const calories = calcDailyCalories(tdee, form.goal);
  const bodyFat = calcBodyFat(bmi, age, form.gender);
  const water = calcWaterTarget(w);
  const cat = bmiCategory(bmi);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* BMI */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Ruler className="h-4 w-4 text-primary" /> BMI Calculator
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-end justify-between">
            <span className="font-display text-4xl font-bold">
              {bmi || "—"}
            </span>
            <Badge
              variant={
                cat.tone === "good"
                  ? "success"
                  : cat.tone === "warn"
                    ? "warning"
                    : cat.tone === "bad"
                      ? "destructive"
                      : "secondary"
              }
            >
              {cat.label}
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Body fat */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <HeartPulse className="h-4 w-4 text-accent" /> Body Fat Estimate
          </CardTitle>
        </CardHeader>
        <CardContent>
          <span className="font-display text-4xl font-bold">
            {bodyFat || "—"}
            <span className="ml-1 text-sm font-normal text-muted-foreground">
              %
            </span>
          </span>
          <p className="mt-1 text-xs text-muted-foreground">
            Deurenberg estimate — not a DEXA scan.
          </p>
        </CardContent>
      </Card>

      {/* Calorie target */}
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Flame className="h-4 w-4 text-warning" /> Calorie Target
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid grid-cols-3 gap-2 text-center">
              <Metric label="BMR" value={bmr || "—"} />
              <Metric label="TDEE" value={tdee || "—"} />
              <Metric label="Target" value={calories || "—"} highlight />
            </div>
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label>Goal</Label>
                <Select value={form.goal} onValueChange={(v) => set("goal", v)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="WEIGHT_LOSS">Weight Loss</SelectItem>
                    <SelectItem value="MUSCLE_GAIN">Muscle Gain</SelectItem>
                    <SelectItem value="STRENGTH">Strength</SelectItem>
                    <SelectItem value="ENDURANCE">Endurance</SelectItem>
                    <SelectItem value="MAINTAIN">Maintain</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Activity</Label>
                <Select
                  value={form.activity}
                  onValueChange={(v) => set("activity", v)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(Object.keys(ACTIVITY_LABELS) as Activity[]).map((a) => (
                      <SelectItem key={a} value={a}>
                        {ACTIVITY_LABELS[a]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Water */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Droplet className="h-4 w-4 text-accent" /> Water Target
          </CardTitle>
        </CardHeader>
        <CardContent>
          <span className="font-display text-4xl font-bold">
            {water || "—"}
            <span className="ml-1 text-sm font-normal text-muted-foreground">
              ml/day
            </span>
          </span>
        </CardContent>
      </Card>

      {/* Inputs */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Your metrics</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label>Sex</Label>
            <Select value={form.gender} onValueChange={(v) => set("gender", v)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="MALE">Male</SelectItem>
                <SelectItem value="FEMALE">Female</SelectItem>
                <SelectItem value="OTHER">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Age</Label>
            <Input type="number" value={form.age} onChange={(e) => set("age", e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Height (cm)</Label>
            <Input type="number" value={form.heightCm} onChange={(e) => set("heightCm", e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Weight (kg)</Label>
            <Input type="number" value={form.weightKg} onChange={(e) => set("weightKg", e.target.value)} />
          </div>
        </CardContent>
      </Card>

      {/* Achievements */}
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Award className="h-4 w-4 text-warning" /> Achievement Badges
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {ACHIEVEMENTS.map((a) => (
              <div
                key={a.slug}
                className={
                  "flex items-center gap-3 rounded-xl border p-3 transition-opacity " +
                  (a.earned
                    ? "border-warning/30 bg-warning/5"
                    : "opacity-50")
                }
              >
                <div
                  className={
                    "rounded-xl p-2 " +
                    (a.earned
                      ? "bg-warning/15 text-warning"
                      : "bg-muted text-muted-foreground")
                  }
                >
                  <Award className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-medium">{a.name}</p>
                  <p className="text-xs text-muted-foreground">{a.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function Metric({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string | number;
  highlight?: boolean;
}) {
  return (
    <div
      className={
        "rounded-xl border p-3 " +
        (highlight ? "border-primary/40 bg-primary/5" : "border-border/60")
      }
    >
      <p className="text-xs text-muted-foreground">{label}</p>
      <p
        className={
          "mt-1 font-display text-xl font-bold " +
          (highlight ? "text-primary" : "")
        }
      >
        {value}
      </p>
    </div>
  );
}
