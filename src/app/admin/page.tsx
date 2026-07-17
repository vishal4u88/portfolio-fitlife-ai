import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { AdminDashboard } from "@/components/admin/admin-dashboard";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Admin",
};

export default async function AdminPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login?callbackUrl=/admin");
  if (session.user.role !== "ADMIN") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
        <Logo />
        <h1 className="font-display text-2xl font-bold">Admin access required</h1>
        <p className="max-w-sm text-sm text-muted-foreground">
          This area is restricted to administrators. Set your user&apos;s role to
          &quot;ADMIN&quot; in the database to gain access.
        </p>
        <Button asChild>
          <Link href="/dashboard">Back to dashboard</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="flex h-16 items-center justify-between border-b border-border/60 px-6">
        <div className="flex items-center gap-3">
          <Logo />
          <Badge className="bg-brand-gradient text-white">Admin</Badge>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/dashboard">View app</Link>
          </Button>
          <ThemeToggle />
        </div>
      </header>
      <div className="mx-auto max-w-6xl space-y-6 p-6">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight">
            Admin Dashboard
          </h1>
          <p className="text-sm text-muted-foreground">
            Users, subscriptions, analytics and plan management.
          </p>
        </div>
        <AdminDashboard />
      </div>
    </div>
  );
}
