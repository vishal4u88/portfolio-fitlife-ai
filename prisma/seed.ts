import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { recommendTargets, calcWaterTarget } from "../src/lib/calculators";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding FitLife AI…");

  const password = await bcrypt.hash("Password123", 12);

  // ---- Admin ----
  const adminEmail = "admin@fitlife.ai";
  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      name: "FitLife Admin",
      email: adminEmail,
      password,
      role: "ADMIN",
      profile: { create: { waterTargetMl: 2500 } },
      subscription: { create: { plan: "ELITE", status: "ACTIVE" } },
    },
  });

  // ---- Demo user ----
  const demoEmail = "demo@fitlife.ai";
  const rec = recommendTargets({
    weightKg: 80,
    heightCm: 178,
    age: 28,
    gender: "MALE",
    activity: "MODERATE",
    goal: "MUSCLE_GAIN",
  });

  const demo = await prisma.user.upsert({
    where: { email: demoEmail },
    update: {},
    create: {
      name: "Demo Athlete",
      email: demoEmail,
      password,
      profile: {
        create: {
          gender: "MALE",
          age: 28,
          heightCm: 178,
          weightKg: 80,
          targetWeightKg: 76,
          activityLevel: "MODERATE",
          goal: "MUSCLE_GAIN",
          experienceLevel: "INTERMEDIATE",
          dietType: "NON_VEG",
          ...rec,
          waterTargetMl: calcWaterTarget(80),
          onboarded: true,
          currentStreak: 12,
          longestStreak: 28,
        },
      },
      subscription: { create: { plan: "PRO", status: "ACTIVE" } },
    },
  });

  // ---- Sample progress logs for demo ----
  for (let i = 29; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const weight = Math.round((80 - i * 0.12) * 10) / 10;
    await prisma.progressLog.upsert({
      where: { userId_date: { userId: demo.id, date } },
      update: {},
      create: {
        userId: demo.id,
        date,
        weightKg: weight,
        bodyFatPct: Math.round((24 - i * 0.05) * 10) / 10,
        caloriesConsumed: 2100,
        caloriesBurned: 450,
        workoutsCompleted: i % 2 === 0 ? 1 : 0,
        waterIntakeMl: 1800 + (i % 5) * 150,
      },
    });
  }

  // ---- Achievements ----
  const achievements = [
    { slug: "first-workout", name: "First Rep", description: "Logged your first workout", icon: "dumbbell", threshold: 1 },
    { slug: "streak-7", name: "Week Warrior", description: "7-day streak", icon: "flame", threshold: 7 },
    { slug: "streak-30", name: "Unstoppable", description: "30-day streak", icon: "flame", threshold: 30 },
    { slug: "lose-5", name: "5kg Down", description: "Lost 5kg", icon: "trending-down", threshold: 5 },
    { slug: "plan-10", name: "Planner Pro", description: "Generated 10 plans", icon: "sparkles", threshold: 10 },
    { slug: "water-100", name: "Hydrated", description: "Hit water goal 100×", icon: "droplet", threshold: 100 },
  ];
  for (const a of achievements) {
    await prisma.achievement.upsert({
      where: { slug: a.slug },
      update: {},
      create: a,
    });
  }

  console.log("✅ Seed complete");
  console.log(`   Admin : ${adminEmail} / Password123`);
  console.log(`   Demo  : ${demoEmail} / Password123`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
