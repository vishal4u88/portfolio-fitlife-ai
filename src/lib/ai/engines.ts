import { getAIProvider } from "./providers";
import {
  buildMockDiet,
  buildMockWorkout,
} from "./mock";
import {
  dietSystemPrompt,
  dietUserPrompt,
  workoutSystemPrompt,
  workoutUserPrompt,
} from "./prompts";
import type {
  DietInput,
  DietPlanContent,
  WorkoutInput,
  WorkoutPlanContent,
} from "@/lib/types";
import { safeJsonParse } from "@/lib/utils";

/** Extract a JSON object from a possibly-markdown-wrapped string. */
function extractJson(text: string): string {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenced) return fenced[1].trim();
  const first = text.indexOf("{");
  const last = text.lastIndexOf("}");
  if (first !== -1 && last !== -1) return text.slice(first, last + 1);
  return text;
}

// ============================================================
// 1. AI Workout Generator
// ============================================================
export async function generateWorkout(
  input: WorkoutInput
): Promise<WorkoutPlanContent> {
  const provider = getAIProvider();
  if (provider.id === "mock") return buildMockWorkout(input);
  try {
    const raw = await provider.complete({
      system: workoutSystemPrompt(),
      messages: [{ role: "user", content: workoutUserPrompt(input) }],
      options: { temperature: 0.6, maxTokens: 2000 },
    });
    const parsed = safeJsonParse<WorkoutPlanContent | null>(
      extractJson(raw),
      null
    );
    if (parsed && Array.isArray(parsed.days) && parsed.days.length) {
      return parsed;
    }
    return buildMockWorkout(input);
  } catch {
    return buildMockWorkout(input);
  }
}

// ============================================================
// 2. AI Diet Generator
// ============================================================
export async function generateDiet(
  input: DietInput
): Promise<DietPlanContent> {
  const provider = getAIProvider();
  if (provider.id === "mock") return buildMockDiet(input);
  try {
    const raw = await provider.complete({
      system: dietSystemPrompt(),
      messages: [{ role: "user", content: dietUserPrompt(input) }],
      options: { temperature: 0.6, maxTokens: 2000 },
    });
    const parsed = safeJsonParse<DietPlanContent | null>(
      extractJson(raw),
      null
    );
    if (parsed && Array.isArray(parsed.meals) && parsed.meals.length) {
      return parsed;
    }
    return buildMockDiet(input);
  } catch {
    return buildMockDiet(input);
  }
}

// ============================================================
// 4. Goal Recommendation Engine
// ============================================================
export function recommendGoal(input: {
  bmi: number;
  age: number;
  currentWeight: number;
  targetWeight?: number | null;
}): { goal: string; reason: string } {
  if (input.targetWeight) {
    if (input.targetWeight < input.currentWeight - 1)
      return {
        goal: "WEIGHT_LOSS",
        reason: "Your target weight is below your current weight.",
      };
    if (input.targetWeight > input.currentWeight + 1)
      return {
        goal: "MUSCLE_GAIN",
        reason: "Your target weight is above your current weight.",
      };
  }
  if (input.bmi >= 25)
    return {
      goal: "WEIGHT_LOSS",
      reason: "A BMI above 25 suggests a fat-loss focus will benefit your health.",
    };
  if (input.bmi < 18.5)
    return {
      goal: "MUSCLE_GAIN",
      reason: "A BMI below 18.5 suggests building lean mass is ideal.",
    };
  return {
    goal: "MAINTAIN",
    reason: "Your BMI is healthy — focus on strength and body recomposition.",
  };
}

// ============================================================
// 6. Progress Analysis Engine
// ============================================================
export interface ProgressPoint {
  date: string;
  weightKg?: number | null;
  bodyFatPct?: number | null;
  caloriesConsumed?: number | null;
  workoutsCompleted?: number;
}

export function analyzeProgress(logs: ProgressPoint[]): {
  trend: "up" | "down" | "flat";
  weightChangeKg: number;
  avgWorkouts: number;
  insight: string;
} {
  const withWeight = logs.filter((l) => typeof l.weightKg === "number");
  if (withWeight.length < 2) {
    return {
      trend: "flat",
      weightChangeKg: 0,
      avgWorkouts:
        logs.reduce((a, l) => a + (l.workoutsCompleted ?? 0), 0) /
        Math.max(logs.length, 1),
      insight:
        "Log at least two weigh-ins to unlock trend analysis. Keep it consistent!",
    };
  }
  const first = withWeight[0].weightKg as number;
  const last = withWeight[withWeight.length - 1].weightKg as number;
  const change = Math.round((last - first) * 10) / 10;
  const trend = change < -0.3 ? "down" : change > 0.3 ? "up" : "flat";
  const avgWorkouts =
    logs.reduce((a, l) => a + (l.workoutsCompleted ?? 0), 0) /
    Math.max(logs.length, 1);

  let insight = "";
  if (trend === "down")
    insight = `You've lost ${Math.abs(change)}kg over this period — excellent fat-loss progress. Keep protein high to preserve muscle.`;
  else if (trend === "up")
    insight = `You've gained ${change}kg. If muscle gain is the goal, ensure it's lean — otherwise tighten your calorie intake.`;
  else
    insight =
      "Your weight is stable. If you want change, adjust calories by ~10% and stay consistent for 2-3 weeks.";

  return { trend, weightChangeKg: change, avgWorkouts, insight };
}
