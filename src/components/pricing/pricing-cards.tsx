import Link from "next/link";
import { Check, Minus } from "lucide-react";
import { PRICING_TIERS } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function PricingCards() {
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {PRICING_TIERS.map((tier) => (
        <div
          key={tier.id}
          className={cn(
            "relative flex flex-col rounded-2xl border p-7",
            tier.highlighted
              ? "border-primary/50 bg-card shadow-xl shadow-primary/10 ring-1 ring-primary/30"
              : "border-border/60 bg-card"
          )}
        >
          {tier.highlighted && (
            <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-brand-gradient text-white">
              Most popular
            </Badge>
          )}

          <h3 className="font-display text-xl font-bold">{tier.name}</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {tier.description}
          </p>

          <div className="mt-6 flex items-end gap-1">
            <span className="font-display text-4xl font-bold tracking-tight">
              ${tier.price}
            </span>
            <span className="mb-1 text-sm text-muted-foreground">
              /{tier.period}
            </span>
          </div>

          <Button
            variant={tier.highlighted ? "gradient" : "outline"}
            className="mt-6 w-full"
            asChild
          >
            <Link href="/register">{tier.cta}</Link>
          </Button>

          <ul className="mt-7 space-y-3 text-sm">
            {tier.features.map((f) => (
              <li
                key={f.label}
                className={cn(
                  "flex items-start gap-2.5",
                  !f.included && "text-muted-foreground/60"
                )}
              >
                {f.included ? (
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                ) : (
                  <Minus className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground/50" />
                )}
                <span>{f.label}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
