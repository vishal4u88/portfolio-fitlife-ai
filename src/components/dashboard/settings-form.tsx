"use client";

import * as React from "react";
import { signOut } from "next-auth/react";
import { Flame, LogOut, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";

interface SettingsProps {
  userName: string;
  email: string;
  plan: string;
  streak: number;
  notifications: { id: string; title: string; body?: string }[];
}

const PLAN_FEATURES: Record<string, string[]> = {
  FREE: ["1 workout plan", "1 diet plan", "Progress tracking"],
  PRO: ["Unlimited plans", "Advanced analytics", "PDF export", "Reminders"],
  ELITE: ["Everything in Pro", "Priority AI", "Body analysis", "Support"],
};

export function SettingsForm({
  userName,
  email,
  plan,
  streak,
  notifications,
}: SettingsProps) {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Account</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-sm text-muted-foreground">Name</p>
              <p className="font-medium">{userName}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Email</p>
              <p className="font-medium">{email}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Flame className="h-4 w-4 text-warning" />
            <span className="text-sm">
              {streak}-day streak · keep it going!
            </span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Membership</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between rounded-xl bg-brand-gradient-soft p-4">
            <div>
              <p className="text-sm text-muted-foreground">Current plan</p>
              <p className="font-display text-xl font-bold">{plan}</p>
            </div>
            <Button variant="gradient" asChild>
              <a href="/pricing">Manage plan</a>
            </Button>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {(PLAN_FEATURES[plan] ?? []).map((f) => (
              <Badge key={f} variant="secondary">
                {f}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Notifications</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {[
            { label: "Workout reminders", on: true },
            { label: "Meal reminders", on: true },
            { label: "Weekly progress email", on: false },
            { label: "Product updates", on: true },
          ].map((n) => (
            <div
              key={n.label}
              className="flex items-center justify-between py-1"
            >
              <span className="text-sm">{n.label}</span>
              <Switch defaultChecked={n.on} />
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Danger zone</CardTitle>
        </CardHeader>
        <CardContent>
          <Separator className="mb-4" />
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Log out</p>
              <p className="text-xs text-muted-foreground">
                End your session on this device.
              </p>
            </div>
            <Button
              variant="outline"
              onClick={() => signOut({ callbackUrl: "/login" })}
            >
              <LogOut className="h-4 w-4" /> Log out
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
