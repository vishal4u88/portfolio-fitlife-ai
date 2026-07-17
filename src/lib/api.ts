import { NextResponse } from "next/server";
import { ZodError } from "zod";

/** Standard success response. */
export function ok<T>(data: T, init?: ResponseInit) {
  return NextResponse.json({ success: true, data }, init);
}

/** Standard error response. */
export function fail(message: string, status = 400, extra?: unknown) {
  return NextResponse.json(
    { success: false, error: message, details: extra },
    { status }
  );
}

/** Wrap a route handler with consistent error handling. */
export function handleError(error: unknown) {
  if (error instanceof ZodError) {
    return fail("Validation failed", 422, error.flatten().fieldErrors);
  }
  if (error instanceof Error) {
    console.error("[API ERROR]", error.message);
    return fail(error.message, 500);
  }
  console.error("[API ERROR] unknown", error);
  return fail("An unexpected error occurred", 500);
}
