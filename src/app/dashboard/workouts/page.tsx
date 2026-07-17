import type { Metadata } from "next";
import { Topbar } from "@/components/dashboard/topbar";
import { WorkoutPlanner } from "@/components/workout/workout-planner";
import { getDashboardData } from "@/lib/data";

export const metadata: Metadata = {
  title: "Workout Planner",
};

export default async function WorkoutsPage() {
  const d = await getDashboardData();
  const defaults = {
    goal: "MUSCLE_GAIN" as const,
    level: "BEGINNER" as const,
    age: 28,
    weightKg: d.weightKg || 80,
    heightCm: 175,
    daysPerWeek: 4,
  };

  return (
    <>
      <Topbar
        title="Workout Planner"
        subtitle="AI-generated programs tailored to your body"
        avatar={d.avatar}
        userName={d.userName}
        plan={d.plan}
        notifications={d.notifications}
      />
      <div className="p-4 sm:p-6 lg:p-8">
        <WorkoutPlanner defaults={defaults} />
      </div>
    </>
  );
}
