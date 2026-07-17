import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateWorkout } from "@/lib/ai/engines";
import { workoutGenSchema } from "@/lib/validations";
import { GOAL_LABELS, LEVEL_LABELS } from "@/lib/constants";
import { handleError } from "@/lib/api";

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const input = workoutGenSchema.parse(body);

    const plan = await generateWorkout({
      goal: input.goal,
      level: input.level,
      age: input.age,
      weightKg: input.weightKg,
      heightCm: input.heightCm,
      daysPerWeek: input.daysPerWeek,
      durationWeeks: input.durationWeeks,
      equipment: input.equipment,
      limitations: input.limitations,
    });

    // Persist the generated plan
    const saved = await prisma.workoutPlan.create({
      data: {
        userId: session.user.id,
        title: `${LEVEL_LABELS[input.level]} ${GOAL_LABELS[input.goal]} · ${input.daysPerWeek}/wk`,
        goal: input.goal,
        level: input.level,
        daysPerWeek: input.daysPerWeek,
        durationWeeks: input.durationWeeks,
        content: plan as object,
        status: "ACTIVE",
      },
    });

    return NextResponse.json({ success: true, data: { id: saved.id, plan } });
  } catch (error) {
    return handleError(error);
  }
}
