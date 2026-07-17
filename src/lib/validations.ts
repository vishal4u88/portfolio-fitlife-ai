import { z } from "zod";

// ---------------- Auth ----------------

export const registerSchema = z
  .object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.string().email("Enter a valid email"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Include at least one uppercase letter")
      .regex(/[0-9]/, "Include at least one number"),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email("Enter a valid email"),
});

// ---------------- Profile / Onboarding ----------------

export const profileSchema = z.object({
  gender: z.enum(["MALE", "FEMALE", "OTHER"]),
  age: z.coerce.number().int().min(13).max(100),
  heightCm: z.coerce.number().int().min(120).max(230),
  weightKg: z.coerce.number().min(30).max(300),
  targetWeightKg: z.coerce.number().min(30).max(300).optional(),
  activityLevel: z.enum([
    "SEDENTARY",
    "LIGHT",
    "MODERATE",
    "ACTIVE",
    "VERY_ACTIVE",
  ]),
  goal: z.enum([
    "WEIGHT_LOSS",
    "MUSCLE_GAIN",
    "STRENGTH",
    "ENDURANCE",
    "MAINTAIN",
  ]),
  experienceLevel: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]),
  dietType: z.enum(["VEGETARIAN", "VEGAN", "NON_VEG", "KETO"]),
});

// ---------------- Generators ----------------

export const workoutGenSchema = z.object({
  goal: z.enum([
    "WEIGHT_LOSS",
    "MUSCLE_GAIN",
    "STRENGTH",
    "ENDURANCE",
    "MAINTAIN",
  ]),
  level: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]),
  age: z.coerce.number().int().min(13).max(100),
  weightKg: z.coerce.number().min(30).max(300),
  heightCm: z.coerce.number().int().min(120).max(230),
  daysPerWeek: z.coerce.number().int().min(2).max(6),
  durationWeeks: z.coerce.number().int().min(4).max(24),
  equipment: z.string().optional(),
  limitations: z.string().optional(),
});

export const dietGenSchema = z.object({
  goal: z.enum([
    "WEIGHT_LOSS",
    "MUSCLE_GAIN",
    "STRENGTH",
    "ENDURANCE",
    "MAINTAIN",
  ]),
  dietType: z.enum(["VEGETARIAN", "VEGAN", "NON_VEG", "KETO"]),
  age: z.coerce.number().int().min(13).max(100),
  weightKg: z.coerce.number().min(30).max(300),
  heightCm: z.coerce.number().int().min(120).max(230),
  targetCalories: z.coerce.number().int().min(1000).max(5000),
  allergies: z.string().optional(),
  mealsPerDay: z.coerce.number().int().min(3).max(6).optional(),
});

// ---------------- Progress ----------------

export const progressSchema = z.object({
  date: z.string().optional(),
  weightKg: z.coerce.number().min(30).max(300).optional(),
  bodyFatPct: z.coerce.number().min(3).max(60).optional(),
  caloriesConsumed: z.coerce.number().int().min(0).max(10000).optional(),
  caloriesBurned: z.coerce.number().int().min(0).max(10000).optional(),
  workoutsCompleted: z.coerce.number().int().min(0).max(10).optional(),
  waterIntakeMl: z.coerce.number().int().min(0).max(10000).optional(),
  steps: z.coerce.number().int().min(0).max(100000).optional(),
  note: z.string().max(280).optional(),
});

// ---------------- Chat ----------------

export const chatSchema = z.object({
  conversationId: z.string().optional(),
  message: z.string().min(1).max(4000),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ProfileInput = z.infer<typeof profileSchema>;
export type WorkoutGenInput = z.infer<typeof workoutGenSchema>;
export type DietGenInput = z.infer<typeof dietGenSchema>;
export type ProgressInput = z.infer<typeof progressSchema>;
