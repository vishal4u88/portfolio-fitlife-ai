import Link from "next/link";
import { Logo } from "@/components/logo";
import { APP_NAME } from "@/lib/constants";

const FOOTER_NAV: { title: string; links: { label: string; href: string }[] }[] =
  [
    {
      title: "Product",
      links: [
        { label: "Features", href: "/#features" },
        { label: "Pricing", href: "/pricing" },
        { label: "Workout Planner", href: "/dashboard/workouts" },
        { label: "Diet Planner", href: "/dashboard/diet" },
      ],
    },
    {
      title: "Company",
      links: [
        { label: "About", href: "/#" },
        { label: "Blog", href: "/#" },
        { label: "Careers", href: "/#" },
        { label: "Contact", href: "/#" },
      ],
    },
    {
      title: "Legal",
      links: [
        { label: "Privacy", href: "/#" },
        { label: "Terms", href: "/#" },
        { label: "Cookies", href: "/#" },
        { label: "Health disclaimer", href: "/#" },
      ],
    },
  ];

export function SiteFooter() {
  return (
    <footer className="border-t border-border/60 bg-background">
      <div className="container py-14">
        <div className="grid gap-10 lg:grid-cols-4">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm text-muted-foreground">
              Your personal AI fitness coach. Smarter training, better results,
              every single day.
            </p>
          </div>
          {FOOTER_NAV.map((col) => (
            <div key={col.title}>
              <h4 className="text-sm font-semibold">{col.title}</h4>
              <ul className="mt-4 space-y-3">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link
                      href={l.href}
                      className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border/60 pt-6 sm:flex-row">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} {APP_NAME}. All rights reserved. Not
            medical advice.
          </p>
          <p className="text-xs text-muted-foreground">
            Built with Next.js · Prisma · OpenAI
          </p>
        </div>
      </div>
    </footer>
  );
}
