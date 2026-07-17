import type { Metadata } from "next";
import { Topbar } from "@/components/dashboard/topbar";
import { SettingsForm } from "@/components/dashboard/settings-form";
import { getDashboardData } from "@/lib/data";

export const metadata: Metadata = {
  title: "Settings",
};

export default async function SettingsPage() {
  const d = await getDashboardData();
  return (
    <>
      <Topbar
        title="Settings"
        subtitle="Manage your account and preferences"
        avatar={d.avatar}
        userName={d.userName}
        plan={d.plan}
        notifications={d.notifications}
      />
      <div className="mx-auto max-w-3xl p-4 sm:p-6 lg:p-8">
        <SettingsForm
          userName={d.userName}
          email={d.email}
          plan={d.plan}
          streak={d.streak}
          notifications={d.notifications}
        />
      </div>
    </>
  );
}
