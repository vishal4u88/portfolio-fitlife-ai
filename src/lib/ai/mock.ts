import type { AIProvider, CompleteParams } from "./types";
import type {
  DietInput,
  DietPlanContent,
  Meal,
  WorkoutInput,
  WorkoutPlanContent,
} from "@/lib/types";
import { dietNote } from "@/lib/calculators";

// ============================================================
// Deterministic mock provider — the app runs end-to-end with
// NO API key. Used automatically when AI_PROVIDER=mock.
// ============================================================

export function createMockProvider(): AIProvider {
  return {
    id: "mock",
    label: "Mock (offline)",
    async complete(_params: CompleteParams) {
      return "This is a sample response from the offline mock provider. Configure OPENAI_API_KEY (or ANTHROPIC_API_KEY) to enable real AI coaching.";
    },
    async *stream(_params: CompleteParams) {
      const reply =
        "Hey! I'm your AI fitness coach (running in offline demo mode). " +
        "Once you add an API key, I can generate fully personalized workout and diet plans, answer nutrition questions, and adapt to your progress. " +
        "In the meantime, try the Workout and Diet planners — they work fully offline with smart rule-based recommendations!";
      for (const word of reply.split(" ")) {
        yield word + " ";
      }
    },
  };
}

// ---------------------- Mock workout builder ----------------------

const EXERCISE_LIB: Record<string, { name: string; sets: number; reps: string; restSec: number }[]> = {
  PUSH: [
    { name: "Barbell Bench Press", sets: 4, reps: "8-10", restSec: 90 },
    { name: "Overhead Dumbbell Press", sets: 3, reps: "10-12", restSec: 75 },
    { name: "Incline Dumbbell Press", sets: 3, reps: "10-12", restSec: 75 },
    { name: "Cable Fly", sets: 3, reps: "12-15", restSec: 60 },
    { name: "Triceps Rope Pushdown", sets: 3, reps: "12-15", restSec: 60 },
  ],
  PULL: [
    { name: "Pull-Ups", sets: 4, reps: "6-10", restSec: 90 },
    { name: "Barbell Row", sets: 4, reps: "8-10", restSec: 90 },
    { name: "Lat Pulldown", sets: 3, reps: "10-12", restSec: 75 },
    { name: "Face Pulls", sets: 3, reps: "15", restSec: 45 },
    { name: "Hammer Curls", sets: 3, reps: "12-15", restSec: 60 },
  ],
  LEGS: [
    { name: "Back Squat", sets: 4, reps: "8-10", restSec: 120 },
    { name: "Romanian Deadlift", sets: 3, reps: "10-12", restSec: 90 },
    { name: "Leg Press", sets: 3, reps: "12-15", restSec: 75 },
    { name: "Walking Lunges", sets: 3, reps: "12 each", restSec: 60 },
    { name: "Standing Calf Raise", sets: 4, reps: "15-20", restSec: 45 },
  ],
  UPPER: [
    { name: "Incline Bench Press", sets: 4, reps: "8-10", restSec: 90 },
    { name: "Bent-Over Row", sets: 4, reps: "8-10", restSec: 90 },
    { name: "Seated Shoulder Press", sets: 3, reps: "10-12", restSec: 75 },
    { name: "Lat Pulldown", sets: 3, reps: "10-12", restSec: 75 },
    { name: "Dips", sets: 3, reps: "10-12", restSec: 60 },
  ],
  LOWER: [
    { name: "Front Squat", sets: 4, reps: "8-10", restSec: 120 },
    { name: "Hip Thrust", sets: 3, reps: "10-12", restSec: 75 },
    { name: "Leg Curl", sets: 3, reps: "12-15", restSec: 60 },
    { name: "Bulgarian Split Squat", sets: 3, reps: "10 each", restSec: 60 },
    { name: "Hanging Leg Raise", sets: 3, reps: "15", restSec: 45 },
  ],
  FULL: [
    { name: "Goblet Squat", sets: 3, reps: "12", restSec: 75 },
    { name: "Push-Ups", sets: 3, reps: "15", restSec: 60 },
    { name: "Dumbbell Row", sets: 3, reps: "12", restSec: 60 },
    { name: "Plank", sets: 3, reps: "45s", restSec: 45 },
    { name: "Kettlebell Swing", sets: 3, reps: "20", restSec: 60 },
  ],
};

function splitForDays(days: number): string[] {
  if (days <= 2) return ["FULL", "FULL"];
  if (days === 3) return ["PUSH", "PULL", "LEGS"];
  if (days === 4) return ["UPPER", "LOWER", "PUSH", "PULL"];
  if (days === 5) return ["PUSH", "PULL", "LEGS", "UPPER", "LOWER"];
  return ["PUSH", "PULL", "LEGS", "UPPER", "LOWER", "FULL", "FULL"];
}

export function buildMockWorkout(input: WorkoutInput): WorkoutPlanContent {
  const splits = splitForDays(input.daysPerWeek);
  const intensity =
    input.level === "BEGINNER" ? "moderate" : input.level === "ADVANCED" ? "intense" : "progressive";
  const days = splits.map((focus, i) => ({
    day: i + 1,
    focus,
    exercises: EXERCISE_LIB[focus].map((e) => ({
      ...e,
      notes:
        input.goal === "WEIGHT_LOSS"
          ? "Control tempo, minimal rest."
          : input.goal === "STRENGTH"
            ? "Lift heavy, focus on form."
            : "Focus on mind-muscle connection.",
    })),
  }));

  return {
    summary: `A ${input.daysPerWeek}-day ${intensity} ${input.goal.toLowerCase().replace("_", " ")} program for a ${input.level.toLowerCase()} trainee, ${input.durationWeeks} weeks long. Train each split with progressive overload and log your lifts.`,
    days,
  };
}

// ---------------------- Mock diet builder ----------------------

function mealsFor(diet: DietInput["dietType"], target: number): Meal[] {
  const p = Math.round((target * 0.3) / 4);
  const c = Math.round((target * 0.4) / 4);
  const f = Math.round((target * 0.3) / 9);
  const base = (name: string, items: { name: string; qty: string }[]) => ({
    calories: Math.round(target / 4),
    proteinG: p,
    carbsG: c,
    fatG: f,
    items,
    name,
  });
  const veg = diet === "VEGAN";
  const proteinFood = veg
    ? "Tofu & Tempeh"
    : diet === "VEGETARIAN"
      ? "Greek Yogurt & Eggs"
      : "Chicken & Salmon";
  return [
    {
      type: "BREAKFAST",
      ...base("Power Breakfast", [
        { name: proteinFood, qty: "150g" },
        { name: "Oats", qty: "60g" },
        { name: "Berries", qty: "1 cup" },
      ]),
    },
    {
      type: "LUNCH",
      ...base("Balanced Bowl", [
        { name: "Quinoa", qty: "100g" },
        { name: "Mixed Greens", qty: "2 cups" },
        { name: proteinFood, qty: "180g" },
      ]),
    },
    {
      type: "SNACK",
      ...base("Smart Snack", [
        { name: "Almonds", qty: "30g" },
        { name: "Apple", qty: "1" },
      ]),
    },
    {
      type: "DINNER",
      ...base("Recovery Dinner", [
        { name: proteinFood, qty: "200g" },
        { name: "Sweet Potato", qty: "150g" },
        { name: "Steamed Broccoli", qty: "1 cup" },
      ]),
    },
  ];
}

export function buildMockDiet(input: DietInput): DietPlanContent {
  const meals = mealsFor(input.dietType, input.targetCalories);
  const totals = meals.reduce(
    (a, m) => ({
      calories: a.calories + m.calories,
      proteinG: a.proteinG + m.proteinG,
      carbsG: a.carbsG + m.carbsG,
      fatG: a.fatG + m.fatG,
    }),
    { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 }
  );
  return {
    summary: `A ${input.targetCalories} kcal ${input.dietType.toLowerCase().replace("_", " ")} plan targeting ${input.goal.replace("_", " ").toLowerCase()}. ${dietNote(input.dietType)}`,
    meals: meals.map((m, i) => ({ ...m, ...pickTotals(totals, i, meals.length) })),
  };
}

function pickTotals(t: { calories: number; proteinG: number; carbsG: number; fatG: number }, i: number, n: number) {
  // spread totals evenly with slight rounding correction on last
  const factor = i === n - 1 ? 1 : 1 / n;
  if (i === n - 1) {
    return {
      calories: t.calories,
      proteinG: t.proteinG,
      carbsG: t.carbsG,
      fatG: t.fatG,
    };
  }
  return {
    calories: Math.round(t.calories / n),
    proteinG: Math.round(t.proteinG / n),
    carbsG: Math.round(t.carbsG / n),
    fatG: Math.round(t.fatG / n),
  };
}
