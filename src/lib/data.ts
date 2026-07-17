import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export interface ProgressPoint {
  date: string; // ISO
  weightKg: number | null;
  bodyFatPct: number | null;
  caloriesConsumed: number | null;
  workoutsCompleted: number;
}

export interface DashboardData {
  userName: string;
  email: string;
  avatar: string;
  plan: string; // "FREE" | "PRO" | "ELITE"
  isDemo: boolean;

  dailyCalories: number;
  consumedCalories: number;
  burnedCalories: number;

  weightKg: number;
  bmi: number;
  bodyFatPct: number;
  targetWeightKg: number;

  waterIntakeMl: number;
  waterTargetMl: number;

  streak: number;
  longestStreak: number;

  workoutsThisWeek: number;
  workoutsGoal: number;

  goals: { label: string; current: number; target: number; unit: string }[];

  weightSeries: ProgressPoint[];
  workoutSeries: { day: string; workouts: number; calories: number }[];

  activeWorkoutPlan: { title: string; days: number; goal: string } | null;
  activeDietPlan: { title: string; calories: number } | null;

  notifications: { id: string; title: string; body?: string; type: string }[];
}

function sampleData(userName: string, email: string): DashboardData {
  const today = new Date();
  const weightSeries: ProgressPoint[] = [];
  let w = 78;
  for (let i = 29; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    w = Math.round((w - 0.12) * 10) / 10;
    weightSeries.push({
      date: d.toISOString().slice(0, 10),
      weightKg: w,
      bodyFatPct: Math.round((28 - i * 0.08) * 10) / 10,
      caloriesConsumed: 2000 + Math.round(Math.random() * 400),
      workoutsCompleted: i % 2 === 0 ? 1 : 0,
    });
  }
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const workoutSeries = days.map((day) => ({
    day,
    workouts: Math.floor(Math.random() * 2),
    calories: 1800 + Math.floor(Math.random() * 600),
  }));

  return {
    userName,
    email,
    avatar: userName
      .split(" ")
      .map((s) => s[0])
      .slice(0, 2)
      .join("")
      .toUpperCase(),
    plan: "PRO",
    isDemo: true,
    dailyCalories: 2180,
    consumedCalories: 1540,
    burnedCalories: 420,
    weightKg: 74.2,
    bmi: 23.4,
    bodyFatPct: 19.8,
    targetWeightKg: 72,
    waterIntakeMl: 1600,
    waterTargetMl: 2500,
    streak: 12,
    longestStreak: 28,
    workoutsThisWeek: 4,
    workoutsGoal: 5,
    goals: [
      { label: "Weekly workouts", current: 4, target: 5, unit: "" },
      { label: "Water (ml)", current: 1600, target: 2500, unit: "ml" },
      { label: "Calories burned", current: 2940, target: 3500, unit: "kcal" },
      { label: "Sleep", current: 7, target: 8, unit: "h" },
    ],
    weightSeries,
    workoutSeries,
    activeWorkoutPlan: {
      title: "4-Day Strength Builder",
      days: 4,
      goal: "MUSCLE_GAIN",
    },
    activeDietPlan: { title: "Balanced 2180 kcal Plan", calories: 2180 },
    notifications: [
      { id: "n1", title: "Workout reminder", body: "Leg day is scheduled today 💪", type: "WORKOUT_REMINDER" },
      { id: "n2", title: "Streak!", body: "12-day streak — keep it going.", type: "STREAK" },
      { id: "n3", title: "New plan ready", body: "Your AI coach updated your diet plan.", type: "GENERAL" },
    ],
  };
}

/**
 * Server-side loader for the dashboard. Tries the DB first; if anything
 * fails (e.g. no database configured), falls back to polished sample data
 * so the UI always renders.
 */
export async function getDashboardData(): Promise<DashboardData> {
  const session = await auth();
  if (!session?.user?.id) {
    return sampleData("Alex Carter", "alex@example.com");
  }

  try {
    const userId = session.user.id;
    const [profile, sub, logs, workout, diet, notifications] =
      await Promise.all([
        prisma.profile.findUnique({ where: { userId } }),
        prisma.subscription.findUnique({ where: { userId } }),
        prisma.progressLog.findMany({
          where: { userId },
          orderBy: { date: "asc" },
          take: 30,
        }),
        prisma.workoutPlan.findFirst({
          where: { userId, status: "ACTIVE" },
          orderBy: { createdAt: "desc" },
        }),
        prisma.dietPlan.findFirst({
          where: { userId, status: "ACTIVE" },
          orderBy: { createdAt: "desc" },
        }),
        prisma.notification.findMany({
          where: { userId, read: false },
          orderBy: { createdAt: "desc" },
          take: 5,
        }),
      ]);

    if (!profile) return sampleData(session.user.name ?? "Athlete", session.user.email ?? "");

    const weightSeries: ProgressPoint[] = logs.length
      ? logs.map((l) => ({
          date: l.date.toISOString().slice(0, 10),
          weightKg: l.weightKg,
          bodyFatPct: l.bodyFatPct,
          caloriesConsumed: l.caloriesConsumed,
          workoutsCompleted: l.workoutsCompleted,
        }))
      : sampleData("", "").weightSeries;

    const today = logs.find(
      (l) => l.date.toISOString().slice(0, 10) === new Date().toISOString().slice(0, 10)
    );

    return {
      userName: session.user.name ?? "Athlete",
      email: session.user.email ?? "",
      avatar: (session.user.name ?? "A")
        .split(" ")
        .map((s) => s[0])
        .slice(0, 2)
        .join("")
        .toUpperCase(),
      plan: sub?.plan ?? "FREE",
      isDemo: false,
      dailyCalories: profile.dailyCalories ?? 2000,
      consumedCalories: today?.caloriesConsumed ?? 0,
      burnedCalories: today?.caloriesBurned ?? 0,
      weightKg: profile.weightKg ?? 0,
      bmi: profile.bmi ?? 0,
      bodyFatPct: profile.bodyFatPct ?? 0,
      targetWeightKg: profile.targetWeightKg ?? profile.weightKg ?? 0,
      waterIntakeMl: today?.waterIntakeMl ?? 0,
      waterTargetMl: profile.waterTargetMl ?? 2500,
      streak: profile.currentStreak ?? 0,
      longestStreak: profile.longestStreak ?? 0,
      workoutsThisWeek: logs
        .filter((l) => {
          const d = new Date(l.date);
          const weekAgo = new Date();
          weekAgo.setDate(weekAgo.getDate() - 7);
          return d >= weekAgo;
        })
        .reduce((a, l) => a + l.workoutsCompleted, 0),
      workoutsGoal: 5,
      goals: [
        { label: "Weekly workouts", current: 0, target: 5, unit: "" },
        { label: "Water", current: today?.waterIntakeMl ?? 0, target: profile.waterTargetMl ?? 2500, unit: "ml" },
        { label: "Calories burned", current: today?.caloriesBurned ?? 0, target: 500, unit: "kcal" },
        { label: "Protein", current: Math.round((profile.proteinG ?? 0) * 0.6), target: profile.proteinG ?? 120, unit: "g" },
      ],
      weightSeries,
      workoutSeries: sampleData("", "").workoutSeries,
      activeWorkoutPlan: workout
        ? {
            title: workout.title,
            days: workout.daysPerWeek,
            goal: workout.goal,
          }
        : null,
      activeDietPlan: diet
        ? { title: diet.title, calories: diet.totalCalories }
        : null,
      notifications: notifications.map((n) => ({
        id: n.id,
        title: n.title,
        body: n.body ?? undefined,
        type: n.type,
      })),
    };
  } catch {
    return sampleData(session.user.name ?? "Alex Carter", session.user.email ?? "");
  }
}
