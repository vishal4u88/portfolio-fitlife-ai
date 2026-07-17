import type { Metadata } from "next";
import { Topbar } from "@/components/dashboard/topbar";
import { ChatInterface } from "@/components/coach/chat-interface";
import { getDashboardData } from "@/lib/data";

export const metadata: Metadata = {
  title: "AI Fitness Coach",
};

export default async function CoachPage() {
  const d = await getDashboardData();
  return (
    <>
      <div className="hidden lg:block">
        <Topbar
          title="AI Fitness Coach"
          subtitle="Ask anything — training, nutrition, or progress"
          avatar={d.avatar}
          userName={d.userName}
          plan={d.plan}
          notifications={d.notifications}
        />
      </div>
      <ChatInterface />
    </>
  );
}
