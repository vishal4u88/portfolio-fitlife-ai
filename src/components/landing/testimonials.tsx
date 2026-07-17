import { RevealGroup, RevealItem } from "@/components/reveal";
import { TESTIMONIALS } from "@/lib/constants";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { Quote, Star } from "lucide-react";

export function Testimonials() {
  return (
    <section className="py-24">
      <div className="container">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-primary">
            Testimonials
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Loved by fitness enthusiasts
          </h2>
          <p className="mt-4 text-muted-foreground">
            Real stories from people who transformed their bodies and habits
            with FitLife AI.
          </p>
        </div>

        <RevealGroup className="mt-14 grid gap-5 md:grid-cols-2">
          {TESTIMONIALS.map((t) => (
            <RevealItem key={t.name}>
              <Card className="hover-lift h-full p-6">
                <Quote className="h-7 w-7 text-primary/40" />
                <p className="mt-3 text-[15px] leading-relaxed text-foreground/90">
                  “{t.quote}”
                </p>
                <div className="mt-5 flex items-center gap-3">
                  <Avatar>
                    <AvatarFallback>{t.avatar}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-semibold">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.role}</p>
                  </div>
                  <div className="ml-auto flex">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className="h-3.5 w-3.5 fill-warning text-warning"
                      />
                    ))}
                  </div>
                </div>
              </Card>
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
