"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Loader2, Sparkles } from "lucide-react";
import { Logo } from "@/components/logo";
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
import { toast } from "@/components/ui/use-toast";
import {
  ACTIVITY_LABELS,
  DIET_LABELS,
  GOAL_LABELS,
  LEVEL_LABELS,
} from "@/lib/constants";

type Goal = "WEIGHT_LOSS" | "MUSCLE_GAIN" | "STRENGTH" | "ENDURANCE" | "MAINTAIN";
type Level = "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
type Diet = "VEGETARIAN" | "VEGAN" | "NON_VEG" | "KETO";
type Activity = "SEDENTARY" | "LIGHT" | "MODERATE" | "ACTIVE" | "VERY_ACTIVE";
type Gender = "MALE" | "FEMALE" | "OTHER";

const STEPS = ["About you", "Body & Goal", "Lifestyle"];

export function OnboardingForm({ userName }: { userName?: string }) {
  const router = useRouter();
  const [step, setStep] = React.useState(0);
  const [loading, setLoading] = React.useState(false);

  const [form, setForm] = React.useState({
    name: userName ?? "",
    gender: "MALE" as Gender,
    age: "",
    heightCm: "",
    weightKg: "",
    targetWeightKg: "",
    activityLevel: "MODERATE" as Activity,
    goal: "WEIGHT_LOSS" as Goal,
    experienceLevel: "BEGINNER" as Level,
    dietType: "NON_VEG" as Diet,
  });

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function finish() {
    setLoading(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          gender: form.gender,
          age: Number(form.age),
          heightCm: Number(form.heightCm),
          weightKg: Number(form.weightKg),
          targetWeightKg: form.targetWeightKg ? Number(form.targetWeightKg) : undefined,
          activityLevel: form.activityLevel,
          goal: form.goal,
          experienceLevel: form.experienceLevel,
          dietType: form.dietType,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || "Failed");
      toast({ title: "Profile saved!", description: "Welcome to FitLife AI." });
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Something went wrong",
        description: err instanceof Error ? err.message : "Try again.",
      });
      setLoading(false);
    }
  }

  const canNext =
    step === 0
      ? form.age && form.gender
      : step === 1
        ? form.heightCm && form.weightKg
        : true;

  return (
    <div className="w-full max-w-xl">
      <div className="mb-8 flex flex-col items-center text-center">
        <Logo />
        <h1 className="mt-6 font-display text-3xl font-bold tracking-tight">
          Let&apos;s personalize your plan
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          A few quick questions and your AI coach will do the rest.
        </p>
      </div>

      {/* Stepper */}
      <div className="mb-8 flex items-center justify-center gap-2">
        {STEPS.map((s, i) => (
          <React.Fragment key={s}>
            <div className="flex items-center gap-2">
              <div
                className={
                  "flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold transition-colors " +
                  (i < step
                    ? "bg-brand-gradient text-white"
                    : i === step
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground")
                }
              >
                {i < step ? <Check className="h-4 w-4" /> : i + 1}
              </div>
              <span
                className={
                  "hidden text-sm sm:block " +
                  (i === step ? "font-medium" : "text-muted-foreground")
                }
              >
                {s}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div className="h-px w-8 bg-border sm:w-12" />
            )}
          </React.Fragment>
        ))}
      </div>

      <motion.div
        key={step}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        className="rounded-2xl border border-border/60 bg-card p-6"
      >
        {step === 0 && (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>What's your goal?</Label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {(Object.keys(GOAL_LABELS) as Goal[]).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => set("goal", g)}
                    className={
                      "rounded-lg border px-3 py-2.5 text-sm font-medium transition-colors " +
                      (form.goal === g
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border/60 hover:bg-muted")
                    }
                  >
                    {GOAL_LABELS[g]}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Sex (for calorie accuracy)</Label>
              <Select
                value={form.gender}
                onValueChange={(v) => set("gender", v as Gender)}
              >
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
              <Label htmlFor="age">Age</Label>
              <Input
                id="age"
                type="number"
                placeholder="28"
                value={form.age}
                onChange={(e) => set("age", e.target.value)}
              />
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="height">Height (cm)</Label>
              <Input
                id="height"
                type="number"
                placeholder="175"
                value={form.heightCm}
                onChange={(e) => set("heightCm", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="weight">Weight (kg)</Label>
              <Input
                id="weight"
                type="number"
                placeholder="80"
                value={form.weightKg}
                onChange={(e) => set("weightKg", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="target">Target weight (kg)</Label>
              <Input
                id="target"
                type="number"
                placeholder="72"
                value={form.targetWeightKg}
                onChange={(e) => set("targetWeightKg", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Experience</Label>
              <Select
                value={form.experienceLevel}
                onValueChange={(v) => set("experienceLevel", v as Level)}
              >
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
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>Activity level</Label>
              <Select
                value={form.activityLevel}
                onValueChange={(v) => set("activityLevel", v as Activity)}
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
            <div className="space-y-1.5">
              <Label>Diet preference</Label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {(Object.keys(DIET_LABELS) as Diet[]).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => set("dietType", d)}
                    className={
                      "rounded-lg border px-3 py-2.5 text-sm font-medium transition-colors " +
                      (form.dietType === d
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border/60 hover:bg-muted")
                    }
                  >
                    {DIET_LABELS[d]}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </motion.div>

      <div className="mt-6 flex items-center justify-between">
        <Button
          variant="ghost"
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          disabled={step === 0}
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>
        {step < STEPS.length - 1 ? (
          <Button
            variant="gradient"
            onClick={() => setStep((s) => s + 1)}
            disabled={!canNext}
          >
            Continue <ArrowRight className="h-4 w-4" />
          </Button>
        ) : (
          <Button variant="gradient" onClick={finish} disabled={loading}>
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            Build my plan
          </Button>
        )}
      </div>
    </div>
  );
}
