import type { Metadata } from "next";
import Link from "next/link";
import {
  Activity,
  Apple,
  Dumbbell,
  Flame,
  Sparkles,
  TrendingDown,
} from "lucide-react";
import { getDashboardData } from "@/lib/data";
import { Topbar } from "@/components/dashboard/topbar";
import { StatCard } from "@/components/dashboard/stat-card";
import { WeightChart } from "@/components/dashboard/weight-chart";
import { WorkoutChart } from "@/components/dashboard/workout-chart";
import { WaterTracker } from "@/components/dashboard/water-tracker";
import { StreakCard } from "@/components/dashboard/streak-card";
import { GoalsCard } from "@/components/dashboard/goals-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GOAL_LABELS } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default async function DashboardPage() {
  const d = await getDashboardData();

  const remaining = d.dailyCalories - d.consumedCalories + d.burnedCalories;

  return (
    <>
      <Topbar
        title="Dashboard"
        subtitle={`Welcome back, ${d.userName.split(" ")[0]} 👋`}
        avatar={d.avatar}
        userName={d.userName}
        plan={d.plan}
        notifications={d.notifications}
      />

      <div className="space-y-6 p-4 sm:p-6 lg:p-8">
        {d.isDemo && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-primary/30 bg-primary/5 px-4 py-3 text-sm">
            <span className="flex items-center gap-2 text-primary">
              <Sparkles className="h-4 w-4" />
              Demo mode — showcasing sample data. Sign up to sync your own.
            </span>
            <Button size="sm" variant="gradient" asChild>
              <Link href="/register">Create free account</Link>
            </Button>
          </div>
        )}

        {/* Stat cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Daily Calories"
            value={d.dailyCalories.toLocaleString()}
            unit="kcal"
            icon={Flame}
            accent="warning"
            trend={{ value: 4, direction: "down" }}
          />
          <StatCard
            label="Current Weight"
            value={d.weightKg.toFixed(1)}
            unit="kg"
            icon={TrendingDown}
            accent="primary"
            trend={{ value: 5, direction: "down" }}
          />
          <StatCard
            label="Workouts / Week"
            value={`${d.workoutsThisWeek}/${d.workoutsGoal}`}
            icon={Dumbbell}
            accent="accent"
          />
          <StatCard
            label="BMI"
            value={d.bmi.toFixed(1)}
            icon={Activity}
            accent="success"
          />
        </div>

        {/* Charts row */}
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader className="flex-row items-center justify-between">
              <div>
                <CardTitle>Weight &amp; Body Fat</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Last 30 days · trend {d.weightSeries.length > 1 ? "down" : "—"}
                </p>
              </div>
              <Badge variant="secondary">30d</Badge>
            </CardHeader>
            <CardContent>
              <WeightChart data={d.weightSeries} />
            </CardContent>
          </Card>

          <div className="space-y-6">
            <StreakCard streak={d.streak} longest={d.longestStreak} />
            <WaterTracker intake={d.waterIntakeMl} target={d.waterTargetMl} />
          </div>
        </div>

        {/* Bottom row */}
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Weekly Activity</CardTitle>
              <p className="text-sm text-muted-foreground">
                Workouts completed & calories burned
              </p>
            </CardHeader>
            <CardContent>
              <WorkoutChart data={d.workoutSeries} />
            </CardContent>
          </Card>

          <GoalsCard goals={d.goals} />
        </div>

        {/* Active plans */}
        <div className="grid gap-6 sm:grid-cols-2">
          <ActivePlanCard
            title={d.activeWorkoutPlan?.title ?? "No active workout plan"}
            type="workout"
            meta={
              d.activeWorkoutPlan
                ? `${d.activeWorkoutPlan.days} days · ${GOAL_LABELS[d.activeWorkoutPlan.goal] ?? ""}`
                : "Generate one now"
            }
            cta="Open planner"
            href="/dashboard/workouts"
          />
          <ActivePlanCard
            title={d.activeDietPlan?.title ?? "No active diet plan"}
            type="diet"
            meta={
              d.activeDietPlan
                ? `${d.activeDietPlan.calories} kcal/day`
                : "Generate one now"
            }
            cta="Open planner"
            href="/dashboard/diet"
          />
        </div>
      </div>
    </>
  );
}

function ActivePlanCard({
  title,
  type,
  meta,
  cta,
  href,
}: {
  title: string;
  type: "workout" | "diet";
  meta: string;
  cta: string;
  href: string;
}) {
  const Icon = type === "workout" ? Dumbbell : Apple;
  return (
    <Card className="hover-lift p-5">
      <div className="flex items-start gap-3">
        <div
          className={
            "rounded-xl p-2.5 " +
            (type === "workout"
              ? "bg-accent/10 text-accent"
              : "bg-success/10 text-success")
          }
        >
          <Icon className="h-5 w-5" />
        </div>
        <div className="flex-1">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">
            {type === "workout" ? "Workout Plan" : "Diet Plan"}
          </p>
          <p className="mt-0.5 font-display font-semibold">{title}</p>
          <p className="text-sm text-muted-foreground">{meta}</p>
        </div>
      </div>
      <Button variant="outline" className="mt-4 w-full" asChild>
        <Link href={href}>{cta}</Link>
      </Button>
    </Card>
  );
}
