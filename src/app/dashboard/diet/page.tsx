import type { Metadata } from "next";
import { Topbar } from "@/components/dashboard/topbar";
import { DietPlanner } from "@/components/diet/diet-planner";
import { getDashboardData } from "@/lib/data";

export const metadata: Metadata = {
  title: "Diet Planner",
};

export default async function DietPage() {
  const d = await getDashboardData();
  return (
    <>
      <Topbar
        title="Diet Planner"
        subtitle="Personalized meal plans with calories & macros"
        avatar={d.avatar}
        userName={d.userName}
        plan={d.plan}
        notifications={d.notifications}
      />
      <div className="p-4 sm:p-6 lg:p-8">
        <DietPlanner
          defaults={{
            goal: "WEIGHT_LOSS",
            targetCalories: d.dailyCalories || 2000,
            weightKg: d.weightKg || 80,
            heightCm: 175,
            age: 28,
          }}
        />
      </div>
    </>
  );
}
