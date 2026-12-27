"use client";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
export default function BotBuilderPage() {
  return (
    <DashboardLayout title="Bot Builder" breadcrumb={["Home", "Bot Builder"]}>
      <div className="flex flex-col items-center justify-center h-64 text-center">
        <h2 className="text-lg font-semibold text-text mb-2">Bot Builder</h2>
        <p className="text-sm text-text-muted">This module is managed by another team. Coming soon.</p>
      </div>
    </DashboardLayout>
  );
}
