import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { progressSchema } from "@/lib/validations";
import { handleError } from "@/lib/api";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const logs = await prisma.progressLog.findMany({
      where: { userId: session.user.id },
      orderBy: { date: "desc" },
      take: 90,
    });
    return NextResponse.json({ success: true, data: logs });
  } catch {
    return NextResponse.json({ success: true, data: [] });
  }
}

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const data = progressSchema.parse(body);

    const date = data.date
      ? new Date(data.date)
      : new Date();

    const log = await prisma.progressLog.upsert({
      where: { userId_date: { userId: session.user.id, date } },
      create: { userId: session.user.id, date, ...strip(data) },
      update: strip(data),
    });

    // Update streak when a workout is logged
    if ((data.workoutsCompleted ?? 0) > 0) {
      await prisma.profile.updateMany({
        where: { userId: session.user.id, lastActiveDate: { not: date } },
        data: { currentStreak: { increment: 1 }, lastActiveDate: date },
      });
    }

    return NextResponse.json({ success: true, data: log });
  } catch (error) {
    return handleError(error);
  }
}

function strip<T extends Record<string, unknown>>(obj: T): Partial<T> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) out[k] = v;
  }
  delete out.date;
  return out as Partial<T>;
}
