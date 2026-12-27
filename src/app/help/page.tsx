"use client";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
export default function HelpPage() {
  return (
    <DashboardLayout title="Help & Support" breadcrumb={["Home", "Help"]}>
      <div className="flex flex-col items-center justify-center h-64 text-center">
        <h2 className="text-lg font-semibold text-text mb-2">Help & Support</h2>
        <p className="text-sm text-text-muted">Support resources coming soon.</p>
      </div>
    </DashboardLayout>
  );
}
