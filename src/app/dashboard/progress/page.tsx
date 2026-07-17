import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Topbar } from "@/components/dashboard/topbar";
import { ProgressTracker } from "@/components/progress/progress-tracker";
import { getDashboardData } from "@/lib/data";

export const metadata: Metadata = {
  title: "Progress Tracker",
};

export default async function ProgressPage() {
  const [d, session] = await Promise.all([
    getDashboardData(),
    auth(),
  ]);

  let logs: {
    date: string;
    weightKg: number | null;
    bodyFatPct: number | null;
    caloriesConsumed: number | null;
    caloriesBurned: number | null;
    workoutsCompleted: number;
    waterIntakeMl: number;
  }[] = [];

  if (session?.user?.id) {
    try {
      const dbLogs = await prisma.progressLog.findMany({
        where: { userId: session.user.id },
        orderBy: { date: "asc" },
        take: 90,
      });
      logs = dbLogs.map((l) => ({
        date: l.date.toISOString().slice(0, 10),
        weightKg: l.weightKg,
        bodyFatPct: l.bodyFatPct,
        caloriesConsumed: l.caloriesConsumed,
        caloriesBurned: l.caloriesBurned,
        workoutsCompleted: l.workoutsCompleted,
        waterIntakeMl: l.waterIntakeMl,
      }));
    } catch {
      logs = [];
    }
  }

  return (
    <>
      <Topbar
        title="Progress Tracker"
        subtitle="Log, visualize, and analyze your transformation"
        avatar={d.avatar}
        userName={d.userName}
        plan={d.plan}
        notifications={d.notifications}
      />
      <div className="p-4 sm:p-6 lg:p-8">
        <ProgressTracker
          initialLogs={logs}
          currentWeight={d.weightKg}
          targetWeight={d.targetWeightKg}
        />
      </div>
    </>
  );
}
