import type { DietInput, WorkoutInput } from "@/lib/types";

export const SYSTEM_COACH = `You are FitLife AI, a world-class certified personal trainer and sports nutritionist.
You give safe, practical, encouraging, evidence-based fitness and nutrition advice.
- Always lead with safety; recommend a medical check for any risk factors.
- Be concise, structured, and use markdown.
- If asked for a plan, return valid JSON when the tool requests it.
- Never claim to diagnose medical conditions.`;

export function workoutSystemPrompt(): string {
  return `${SYSTEM_COACH}
You generate structured workout programs as JSON only (no prose).
Return this exact shape:
{
  "summary": "short program overview",
  "days": [
    { "day": 1, "focus": "Push",
      "exercises": [ { "name": "...", "sets": 4, "reps": "8-12", "restSec": 90, "notes": "..." } ] }
  ]
}`;
}

export function dietSystemPrompt(): string {
  return `${SYSTEM_COACH}
You generate structured meal plans as JSON only (no prose).
Return this exact shape:
{
  "summary": "short plan overview",
  "meals": [
    { "type": "BREAKFAST", "name": "...", "items": [ { "name": "...", "qty": "150g" } ],
      "calories": 0, "proteinG": 0, "carbsG": 0, "fatG": 0 }
  ]
}`;
}

export function workoutUserPrompt(i: WorkoutInput): string {
  return `Create a workout plan.
Goal: ${i.goal}
Experience: ${i.level}
Age: ${i.age}, Weight: ${i.weightKg}kg, Height: ${i.heightCm}cm
Days/week: ${i.daysPerWeek}, Duration: ${i.durationWeeks} weeks
Equipment: ${i.equipment ?? "Full gym"}
Limitations: ${i.limitations ?? "None"}`;
}

export function dietUserPrompt(i: DietInput): string {
  return `Create a meal plan.
Goal: ${i.goal}
Diet type: ${i.dietType}
Age: ${i.age}, Weight: ${i.weightKg}kg, Height: ${i.heightCm}cm
Target calories: ${i.targetCalories} kcal/day
Allergies/avoid: ${i.allergies ?? "None"}
Meals per day: ${i.mealsPerDay ?? 4}`;
}
