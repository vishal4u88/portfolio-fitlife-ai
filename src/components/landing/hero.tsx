"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Play, Sparkles, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function Hero() {
  return (
    <section className="relative overflow-hidden pt-28 pb-20 sm:pt-36">
      {/* Background glow + grid */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-0 h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-brand-gradient-soft blur-3xl" />
        <div className="absolute inset-0 bg-grid [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
      </div>

      <div className="container flex flex-col items-center text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Badge variant="secondary" className="mb-6 gap-1.5 py-1.5 pl-1.5 pr-3">
            <span className="flex h-5 items-center gap-1 rounded-full bg-brand-gradient px-2 text-[10px] font-bold text-white">
              <Sparkles className="h-3 w-3" /> AI
            </span>
            Your personal coach, available 24/7
          </Badge>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.05 }}
          className="font-display text-4xl font-bold leading-[1.05] tracking-tight sm:text-6xl md:text-7xl"
        >
          Your Personal
          <br />
          <span className="text-gradient">AI Fitness Coach</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.12 }}
          className="mt-6 max-w-2xl text-balance text-lg text-muted-foreground"
        >
          Lose weight, build muscle, and crush your goals with personalized AI
          workout plans, smart diet generators, and progress tracking — all in
          one beautiful app.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.18 }}
          className="mt-9 flex flex-col gap-3 sm:flex-row"
        >
          <Button variant="gradient" size="lg" asChild>
            <Link href="/register">
              Start free <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button variant="outline" size="lg" asChild>
            <Link href="/dashboard">
              <Play className="h-4 w-4" /> View demo
            </Link>
          </Button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-8 flex items-center gap-2 text-sm text-muted-foreground"
        >
          <div className="flex">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className="h-4 w-4 fill-warning text-warning"
              />
            ))}
          </div>
          <span>Loved by 150,000+ members · No card required</span>
        </motion.div>

        {/* App preview mock */}
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="relative mt-16 w-full max-w-5xl"
        >
          <div className="glass-strong rounded-2xl border border-border/60 p-2 shadow-2xl shadow-black/20">
            <div className="overflow-hidden rounded-xl border border-border/40 bg-card">
              <div className="flex items-center gap-1.5 border-b border-border/40 px-4 py-3">
                <span className="h-3 w-3 rounded-full bg-destructive/70" />
                <span className="h-3 w-3 rounded-full bg-warning/70" />
                <span className="h-3 w-3 rounded-full bg-success/70" />
                <span className="ml-3 text-xs text-muted-foreground">
                  FitLife AI — Dashboard
                </span>
              </div>
              <div className="grid gap-4 p-5 sm:grid-cols-3">
                {[
                  { l: "Daily Calories", v: "2,180", t: "kcal" },
                  { l: "Weight", v: "74.2", t: "kg" },
                  { l: "Streak", v: "12", t: "days" },
                ].map((c) => (
                  <div
                    key={c.l}
                    className="rounded-xl border border-border/50 bg-background/50 p-4 text-left"
                  >
                    <p className="text-xs text-muted-foreground">{c.l}</p>
                    <p className="mt-1 font-display text-2xl font-bold">
                      {c.v}
                      <span className="ml-1 text-sm font-normal text-muted-foreground">
                        {c.t}
                      </span>
                    </p>
                    <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                      <div className="h-full w-2/3 rounded-full bg-brand-gradient" />
                    </div>
                  </div>
                ))}
                <div className="col-span-full rounded-xl border border-border/50 bg-background/50 p-4">
                  <div className="flex h-24 items-end gap-1.5">
                    {[40, 65, 50, 80, 60, 95, 70].map((h, i) => (
                      <div
                        key={i}
                        className="flex-1 rounded-t bg-brand-gradient"
                        style={{ height: `${h}%` }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
