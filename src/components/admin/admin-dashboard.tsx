"use client";

import * as React from "react";
import Link from "next/link";
import {
  CreditCard,
  Dumbbell,
  MessageSquare,
  Salad,
  TrendingUp,
  Users,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface User {
  id: string;
  name: string | null;
  email: string | null;
  createdAt: string;
  plan: string;
  status: string;
  role: string;
}

export function AdminDashboard() {
  const [data, setData] = React.useState<{
    totalUsers: number;
    activeSubs: number;
    totalWorkouts: number;
    totalDiets: number;
    totalMessages: number;
    revenue: number;
    plans: { plan: string; count: number }[];
    recentUsers: User[];
  } | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    fetch("/api/admin/stats")
      .then((r) => r.json())
      .then((j) => {
        if (j.success) setData(j.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="h-28 animate-pulse bg-muted/40" />
        ))}
      </div>
    );
  }

  const stats = [
    { label: "Total users", value: data.totalUsers.toLocaleString(), icon: Users, accent: "text-primary" },
    { label: "Active subs", value: data.activeSubs.toLocaleString(), icon: CreditCard, accent: "text-success" },
    { label: "Workout plans", value: data.totalWorkouts.toLocaleString(), icon: Dumbbell, accent: "text-accent" },
    { label: "Est. revenue", value: `$${data.revenue.toLocaleString()}`, icon: TrendingUp, accent: "text-warning" },
  ];

  const maxPlan = Math.max(...data.plans.map((p) => p.count), 1);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <Card key={s.label} className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  {s.label}
                </span>
                <Icon className={`h-5 w-5 ${s.accent}`} />
              </div>
              <p className="mt-2 font-display text-2xl font-bold">
                {s.value}
              </p>
            </Card>
          );
        })}
      </div>

      <Tabs defaultValue="users">
        <TabsList>
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="subs">Subscriptions</TabsTrigger>
          <TabsTrigger value="plans">Plans</TabsTrigger>
        </TabsList>

        <TabsContent value="users">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Recent users</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border/60 text-left text-xs uppercase text-muted-foreground">
                      <th className="p-2 font-medium">User</th>
                      <th className="p-2 font-medium">Joined</th>
                      <th className="p-2 font-medium">Plan</th>
                      <th className="p-2 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.recentUsers.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="p-4 text-center text-muted-foreground">
                          No users yet — connect a database to see live data.
                        </td>
                      </tr>
                    ) : (
                      data.recentUsers.map((u) => (
                        <tr key={u.id} className="border-b border-border/40">
                          <td className="p-2">
                            <p className="font-medium">{u.name ?? "—"}</p>
                            <p className="text-xs text-muted-foreground">
                              {u.email}
                            </p>
                          </td>
                          <td className="p-2 text-muted-foreground">
                            {new Date(u.createdAt).toLocaleDateString()}
                          </td>
                          <td className="p-2">
                            <Badge variant="secondary">{u.plan}</Badge>
                          </td>
                          <td className="p-2">
                            <Badge
                              variant={
                                u.status === "ACTIVE" ? "success" : "secondary"
                              }
                            >
                              {u.status}
                            </Badge>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="subs">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Subscription breakdown</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {data.plans.map((p) => (
                <div key={p.plan} className="space-y-1.5">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium">{p.plan}</span>
                    <span className="text-muted-foreground">
                      {p.count.toLocaleString()}
                    </span>
                  </div>
                  <Progress value={(p.count / maxPlan) * 100} />
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="plans">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Manage plans</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                { name: "Free", price: "$0", users: data.plans.find((p) => p.plan === "FREE")?.count ?? 0 },
                { name: "Pro", price: "$12/mo", users: data.plans.find((p) => p.plan === "PRO")?.count ?? 0 },
                { name: "Elite", price: "$29/mo", users: data.plans.find((p) => p.plan === "ELITE")?.count ?? 0 },
              ].map((pl) => (
                <div
                  key={pl.name}
                  className="flex items-center justify-between rounded-xl border border-border/60 p-4"
                >
                  <div>
                    <p className="font-medium">{pl.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {pl.users.toLocaleString()} users
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-display font-semibold">
                      {pl.price}
                    </span>
                    <Button variant="outline" size="sm">
                      Edit
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
