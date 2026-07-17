import type { Metadata } from "next";
import { SiteHeader } from "@/components/landing/site-header";
import { SiteFooter } from "@/components/landing/site-footer";
import { FitnessTools } from "@/components/tools/fitness-tools";
import { Reveal } from "@/components/reveal";

export const metadata: Metadata = {
  title: "Fitness Tools",
  description:
    "Free BMI, body fat, calorie and water calculators plus achievement badges.",
};

export default function ToolsPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1 pt-28">
        <div className="container max-w-4xl py-8">
          <Reveal>
            <div className="text-center">
              <h1 className="font-display text-4xl font-bold tracking-tight">
                Fitness Calculators
              </h1>
              <p className="mt-3 text-muted-foreground">
                Science-based estimates for your body, goals, and hydration.
              </p>
            </div>
          </Reveal>
          <div className="mt-10">
            <FitnessTools />
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
