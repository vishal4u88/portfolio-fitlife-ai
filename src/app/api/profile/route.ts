import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { profileSchema } from "@/lib/validations";
import { recommendTargets, calcWaterTarget } from "@/lib/calculators";
import { recommendGoal } from "@/lib/ai/engines";
import { handleError } from "@/lib/api";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id)
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

    const profile = await prisma.profile.findUnique({
      where: { userId: session.user.id },
    });
    return NextResponse.json({ success: true, data: profile });
  } catch (error) {
    return handleError(error);
  }
}

export async function PUT(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id)
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const data = profileSchema.parse(body);

    const rec = recommendTargets({
      weightKg: data.weightKg,
      heightCm: data.heightCm,
      age: data.age,
      gender: data.gender,
      activity: data.activityLevel,
      goal: data.goal,
      targetWeightKg: data.targetWeightKg,
    });

    const goalRec = recommendGoal({
      bmi: rec.bmi,
      age: data.age,
      currentWeight: data.weightKg,
      targetWeight: data.targetWeightKg,
    });

    const profile = await prisma.profile.upsert({
      where: { userId: session.user.id },
      create: {
        userId: session.user.id,
        ...data,
        ...rec,
        waterTargetMl: calcWaterTarget(data.weightKg),
        onboarded: true,
      },
      update: {
        ...data,
        ...rec,
        waterTargetMl: calcWaterTarget(data.weightKg),
        onboarded: true,
      },
    });

    return NextResponse.json({
      success: true,
      data: { profile, recommendation: goalRec },
    });
  } catch (error) {
    return handleError(error);
  }
}
