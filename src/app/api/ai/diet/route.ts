import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateDiet } from "@/lib/ai/engines";
import { dietGenSchema } from "@/lib/validations";
import { DIET_LABELS, GOAL_LABELS } from "@/lib/constants";
import { handleError } from "@/lib/api";

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const input = dietGenSchema.parse(body);

    const plan = await generateDiet({
      goal: input.goal,
      dietType: input.dietType,
      age: input.age,
      weightKg: input.weightKg,
      heightCm: input.heightCm,
      targetCalories: input.targetCalories,
      allergies: input.allergies,
      mealsPerDay: input.mealsPerDay,
    });

    const totals = plan.meals.reduce(
      (a, m) => ({
        calories: a.calories + m.calories,
        protein: a.protein + m.proteinG,
        carbs: a.carbs + m.carbsG,
        fat: a.fat + m.fatG,
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );

    const saved = await prisma.dietPlan.create({
      data: {
        userId: session.user.id,
        title: `${DIET_LABELS[input.dietType]} · ${GOAL_LABELS[input.goal]}`,
        goal: input.goal,
        dietType: input.dietType,
        meals: plan.meals as object,
        totalCalories: totals.calories,
        proteinG: totals.protein,
        carbsG: totals.carbs,
        fatG: totals.fat,
        status: "ACTIVE",
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        id: saved.id,
        plan,
        totals: {
          calories: totals.calories,
          proteinG: totals.protein,
          carbsG: totals.carbs,
          fatG: totals.fat,
        },
      },
    });
  } catch (error) {
    return handleError(error);
  }
}
