import type {
  DietType,
  ExperienceLevel,
  Goal,
} from "@prisma/client";

// ---------------- Plan content shapes ----------------

export interface Exercise {
  name: string;
  sets: number;
  reps: string; // e.g. "8-12" or "AMRAP"
  restSec: number;
  notes?: string;
}

export interface WorkoutDay {
  day: number;
  focus: string; // "Push", "Legs", "Upper", etc.
  exercises: Exercise[];
}

export interface WorkoutPlanContent {
  summary: string;
  days: WorkoutDay[];
}

export interface MealItem {
  name: string;
  qty: string; // "150g"
}

export interface Meal {
  type: "BREAKFAST" | "LUNCH" | "SNACK" | "DINNER";
  name: string;
  items: MealItem[];
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
}

export interface DietPlanContent {
  summary: string;
  meals: Meal[];
}

// ---------------- Generator inputs ----------------

export interface WorkoutInput {
  goal: Goal;
  level: ExperienceLevel;
  age: number;
  weightKg: number;
  heightCm: number;
  daysPerWeek: number;
  durationWeeks: number;
  limitations?: string;
  equipment?: string;
}

export interface DietInput {
  goal: Goal;
  dietType: DietType;
  age: number;
  weightKg: number;
  heightCm: number;
  targetCalories: number;
  allergies?: string;
  mealsPerDay?: number;
}

// ---------------- Chat ----------------

export type ChatRole = "system" | "user" | "assistant";

export interface ChatMessage {
  role: ChatRole;
  content: string;
}
