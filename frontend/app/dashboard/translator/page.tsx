"use client";

import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { DashboardNavbar } from "@/components/dashboard/navbar";
import { TranslatorPanel } from "@/components/translator/translator-panel";

export default function TranslatorPage() {
  return (
    <div className="flex min-h-screen">
      <DashboardSidebar />
      <main className="flex-1 ml-[260px]">
        <DashboardNavbar title="Translator" subtitle="AI-powered translation with live preview" />
        <div className="p-6">
          <TranslatorPanel />
        </div>
      </main>
    </div>
  );
}
