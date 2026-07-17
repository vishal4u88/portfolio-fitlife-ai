import type { Metadata } from "next";
import { SiteHeader } from "@/components/landing/site-header";
import { SiteFooter } from "@/components/landing/site-footer";
import { PricingCards } from "@/components/pricing/pricing-cards";
import { Reveal } from "@/components/reveal";
import { Check } from "lucide-react";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Choose the FitLife AI plan that fits your goals — Free, Pro, or Elite.",
};

const COMPARISON: { feature: string; FREE: boolean | string; PRO: boolean | string; ELITE: boolean | string }[] = [
  { feature: "AI Fitness Coach", FREE: "10/day", PRO: "Unlimited", ELITE: "Unlimited" },
  { feature: "Workout plans", FREE: "1", PRO: "Unlimited", ELITE: "Unlimited" },
  { feature: "Diet plans", FREE: "1", PRO: "Unlimited", ELITE: "Unlimited" },
  { feature: "Progress analytics", FREE: "Basic", PRO: "Advanced", ELITE: "Advanced" },
  { feature: "PDF report export", FREE: false, PRO: true, ELITE: true },
  { feature: "Email reminders", FREE: false, PRO: true, ELITE: true },
  { feature: "Priority AI models", FREE: false, PRO: false, ELITE: true },
  { feature: "Weekly plan updates", FREE: false, PRO: false, ELITE: true },
  { feature: "Dedicated support", FREE: false, PRO: false, ELITE: true },
];

function Cell({ v }: { v: boolean | string }) {
  if (v === true) return <Check className="mx-auto h-5 w-5 text-success" />;
  if (v === false)
    return <span className="mx-auto block h-1.5 w-1.5 rounded-full bg-muted-foreground/40" />;
  return <span className="text-sm font-medium">{v}</span>;
}

export default function PricingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1 pt-28">
        <section className="py-12">
          <div className="container">
            <div className="mx-auto max-w-2xl text-center">
              <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
                Membership Plans
              </h1>
              <p className="mt-4 text-muted-foreground">
                Start free, upgrade anytime. Every plan includes our core AI
                coach and calculators.
              </p>
            </div>

            <Reveal className="mt-14">
              <PricingCards />
            </Reveal>
          </div>
        </section>

        <section className="py-16">
          <div className="container max-w-4xl">
            <h2 className="text-center font-display text-2xl font-bold tracking-tight">
              Compare all features
            </h2>
            <div className="mt-8 overflow-x-auto rounded-2xl border border-border/60">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border/60 bg-muted/30">
                    <th className="p-4 font-medium">Feature</th>
                    {["FREE", "PRO", "ELITE"].map((t) => (
                      <th key={t} className="p-4 text-center font-semibold">
                        {t}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {COMPARISON.map((row) => (
                    <tr
                      key={row.feature}
                      className="border-b border-border/40 last:border-0"
                    >
                      <td className="p-4 text-muted-foreground">
                        {row.feature}
                      </td>
                      <td className="p-4 text-center">
                        <Cell v={row.FREE} />
                      </td>
                      <td className="bg-primary/5 p-4 text-center">
                        <Cell v={row.PRO} />
                      </td>
                      <td className="p-4 text-center">
                        <Cell v={row.ELITE} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
