"use client";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
export default function WorkflowsPage() {
  return (
    <DashboardLayout title="Workflows" breadcrumb={["Home", "Workflows"]}>
      <div className="flex flex-col items-center justify-center h-64 text-center">
        <h2 className="text-lg font-semibold text-text mb-2">Workflows</h2>
        <p className="text-sm text-text-muted">This module is managed by another team. Coming soon.</p>
      </div>
    </DashboardLayout>
  );
}
