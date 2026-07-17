import Link from "next/link";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { cn } from "@/lib/utils";

export function AuthShell({
  children,
  title,
  subtitle,
}: {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="relative min-h-screen lg:grid lg:grid-cols-2">
      {/* Brand panel */}
      <div className="relative hidden overflow-hidden bg-brand-gradient lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="pointer-events-none absolute inset-0 bg-grid opacity-20" />
        <Link href="/" className="relative text-white">
          <Logo className="[&_span]:text-white" />
        </Link>
        <div className="relative max-w-md">
          <h2 className="font-display text-3xl font-bold leading-tight text-white">
            Train smarter, not harder.
          </h2>
          <p className="mt-4 text-white/80">
            Your AI coach builds the plan, tracks your progress, and keeps you
            consistent — so you can focus on showing up.
          </p>
          <div className="mt-8 flex gap-6 text-white/90">
            <div>
              <p className="font-display text-2xl font-bold">150K+</p>
              <p className="text-sm text-white/70">Members</p>
            </div>
            <div>
              <p className="font-display text-2xl font-bold">94%</p>
              <p className="text-sm text-white/70">Hit their goals</p>
            </div>
            <div>
              <p className="font-display text-2xl font-bold">4.9★</p>
              <p className="text-sm text-white/70">Rating</p>
            </div>
          </div>
        </div>
        <p className="relative text-sm text-white/60">
          © {new Date().getFullYear()} FitLife AI. Not medical advice.
        </p>
      </div>

      {/* Form panel */}
      <div className="flex min-h-screen flex-col px-6 py-10 sm:px-12">
        <div className="flex items-center justify-between lg:hidden">
          <Link href="/">
            <Logo />
          </Link>
          <ThemeToggle />
        </div>
        <div className="hidden justify-end lg:flex">
          <ThemeToggle />
        </div>

        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-sm">
            <h1
              className={cn(
                "font-display text-2xl font-bold tracking-tight sm:text-3xl"
              )}
            >
              {title}
            </h1>
            {subtitle && (
              <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
            )}
            <div className="mt-8">{children}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
