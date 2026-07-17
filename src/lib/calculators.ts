import type { ActivityLevel, DietType, Gender, Goal } from "@prisma/client";

// ============================================================
// Fitness calculators — clinically-accepted formulas.
// All inputs metric (kg / cm). All outputs rounded.
// ============================================================

/** Body Mass Index. */
export function calcBmi(weightKg: number, heightCm: number): number {
  const m = heightCm / 100;
  if (m <= 0) return 0;
  return Math.round((weightKg / (m * m)) * 10) / 10;
}

export function bmiCategory(bmi: number): {
  label: string;
  tone: "low" | "good" | "warn" | "bad";
} {
  if (bmi < 18.5) return { label: "Underweight", tone: "warn" };
  if (bmi < 25) return { label: "Healthy", tone: "good" };
  if (bmi < 30) return { label: "Overweight", tone: "warn" };
  return { label: "Obese", tone: "bad" };
}

/**
 * Basal Metabolic Rate — Mifflin-St Jeor equation.
 * More accurate than Harris-Benedict.
 */
export function calcBmr(
  weightKg: number,
  heightCm: number,
  age: number,
  gender: Gender
): number {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return Math.round(gender === "MALE" ? base + 5 : base - 161);
}

const ACTIVITY_FACTOR: Record<ActivityLevel, number> = {
  SEDENTARY: 1.2,
  LIGHT: 1.375,
  MODERATE: 1.55,
  ACTIVE: 1.725,
  VERY_ACTIVE: 1.9,
};

/** Total Daily Energy Expenditure. */
export function calcTdee(
  bmr: number,
  activity: ActivityLevel
): number {
  return Math.round(bmr * ACTIVITY_FACTOR[activity]);
}

/** Daily calorie target given a goal and TDEE. */
export function calcDailyCalories(tdee: number, goal: Goal): number {
  switch (goal) {
    case "WEIGHT_LOSS":
      return Math.round(tdee - 500); // ~0.5kg/week deficit
    case "MUSCLE_GAIN":
      return Math.round(tdee + 350); // lean surplus
    case "STRENGTH":
      return Math.round(tdee + 150);
    case "ENDURANCE":
      return Math.round(tdee); // maintenance + fuel
    case "MAINTAIN":
    default:
      return tdee;
  }
}

export interface MacroSplit {
  proteinG: number;
  carbsG: number;
  fatG: number;
}

/** Macro split (grams) from calorie target + goal + body weight. */
export function calcMacros(
  calories: number,
  weightKg: number,
  goal: Goal
): MacroSplit {
  // Protein priority: 2g/kg for muscle/strength, 1.8 for loss, 1.6 maintain.
  const proteinPerKg =
    goal === "MUSCLE_GAIN" || goal === "STRENGTH"
      ? 2.0
      : goal === "WEIGHT_LOSS"
        ? 1.8
        : 1.6;
  const proteinG = Math.round(weightKg * proteinPerKg);
  const proteinCal = proteinG * 4;

  // Fat: 25-30% of calories.
  const fatPct = goal === "MUSCLE_GAIN" ? 0.25 : 0.28;
  const fatCal = calories * fatPct;
  const fatG = Math.round(fatCal / 9);

  const remaining = Math.max(calories - proteinCal - fatCal, 0);
  const carbsG = Math.round(remaining / 4);

  return { proteinG, carbsG, fatG };
}

/**
 * Body-fat estimate — Deurenberg formula (population-level estimate,
 * not a substitute for DEXA). gender MALE=1, FEMALE=0.
 */
export function calcBodyFat(
  bmi: number,
  age: number,
  gender: Gender
): number {
  const genderVal = gender === "MALE" ? 1 : 0;
  const bf =
    1.2 * bmi + 0.23 * age - 10.8 * genderVal - 5.4;
  return Math.round(Math.max(bf, 3) * 10) / 10;
}

/** Estimated daily water target (ml) ~35ml per kg body weight. */
export function calcWaterTarget(weightKg: number): number {
  return Math.round((weightKg * 35) / 50) * 50 || 2500;
}

/** Build a recommended profile from raw inputs. */
export function recommendTargets(input: {
  weightKg: number;
  heightCm: number;
  age: number;
  gender: Gender;
  activity: ActivityLevel;
  goal: Goal;
  targetWeightKg?: number | null;
}) {
  const bmi = calcBmi(input.weightKg, input.heightCm);
  const bmr = calcBmr(
    input.weightKg,
    input.heightCm,
    input.age,
    input.gender
  );
  const tdee = calcTdee(bmr, input.activity);
  const calories = calcDailyCalories(tdee, input.goal);
  const macros = calcMacros(calories, input.weightKg, input.goal);
  const bodyFat = calcBodyFat(bmi, input.age, input.gender);
  const waterTargetMl = calcWaterTarget(input.weightKg);

  return {
    bmi,
    bmr,
    tdee,
    dailyCalories: calories,
    proteinG: macros.proteinG,
    carbsG: macros.carbsG,
    fatG: macros.fatG,
    bodyFatPct: bodyFat,
    waterTargetMl,
  };
}

/** Diet-type protein adjustment note. */
export function dietNote(diet: DietType): string {
  switch (diet) {
    case "VEGAN":
      return "All plant-based. Prioritize legumes, tofu, tempeh, seitan and combine proteins.";
    case "VEGETARIAN":
      return "Vegetarian. Include eggs/dairy for complete proteins where suitable.";
    case "KETO":
      return "Very low carb (<10%). Emphasize healthy fats and moderate protein.";
    case "NON_VEG":
    default:
      return "Balanced omnivorous plan with lean meats, fish and whole foods.";
  }
}
