import { Reveal } from "@/components/reveal";
import { PricingCards } from "@/components/pricing/pricing-cards";

export function PricingSection() {
  return (
    <section id="pricing" className="py-24">
      <div className="container">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-primary">
            Pricing
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Simple, transparent pricing
          </h2>
          <p className="mt-4 text-muted-foreground">
            Start free forever. Upgrade when you&apos;re ready for unlimited AI
            coaching.
          </p>
        </div>

        <Reveal className="mt-14">
          <PricingCards />
        </Reveal>
      </div>
    </section>
  );
}
