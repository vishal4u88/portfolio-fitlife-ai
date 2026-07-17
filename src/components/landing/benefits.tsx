import { RevealGroup, RevealItem } from "@/components/reveal";
import { BENEFITS } from "@/lib/constants";

export function Benefits() {
  return (
    <section className="py-16">
      <div className="container">
        <div className="relative overflow-hidden rounded-3xl border border-border/60 bg-brand-gradient-soft px-6 py-14 sm:px-14">
          <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-brand-gradient opacity-20 blur-3xl" />
          <div className="relative">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
                Results that speak for themselves
              </h2>
              <p className="mt-3 text-muted-foreground">
                FitLife AI members are hitting goals faster and staying
                consistent longer.
              </p>
            </div>

            <RevealGroup className="mt-12 grid grid-cols-2 gap-6 lg:grid-cols-4">
              {BENEFITS.map((b) => {
                const Icon = b.icon;
                return (
                  <RevealItem key={b.label}>
                    <div className="text-center">
                      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-background/70 text-primary">
                        <Icon className="h-6 w-6" />
                      </div>
                      <p className="font-display text-3xl font-bold tracking-tight">
                        {b.stat}
                      </p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {b.label}
                      </p>
                    </div>
                  </RevealItem>
                );
              })}
            </RevealGroup>
          </div>
        </div>
      </div>
    </section>
  );
}
