"use client";

import { useCallback, useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import {
  TrendingUp,
  Mail,
  Phone,
  Calendar,
  Send,
  Clock,
  CheckCircle2,
  AlertCircle,
  Users,
  RefreshCw,
  Filter,
  MoreHorizontal,
  type LucideIcon,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend,
} from "recharts";
import {
  dashboardStats,
  chartData,
  leadDistribution,
  messageActivity,
  followUps,
  upcomingBookings,
  recentConversations,
  contacts,
} from "@/data/mockData";
import { cn, formatDate } from "@/lib/utils";
import { Skeleton, SkeletonCircle, SkeletonText } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { Avatar } from "@/components/ui/avatar";

/* ------------------------------------------------------------------ */
/*  Development mock data notice                                      */
/*  This dashboard uses isolated mock data from src/data/mockData.ts. */
/*  No backend API is currently connected. When APIs are ready,       */
/*  replace the mock data fetchers below with real service calls.     */
/* ------------------------------------------------------------------ */

type ViewState = "loading" | "data" | "empty" | "error";

interface KpiCardProps {
  title: string;
  value: number | string;
  change?: number;
  changeLabel?: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  trend?: "up" | "down" | "neutral";
  subtitle?: string;
}

function KpiCard({
  title,
  value,
  change,
  changeLabel,
  icon: Icon,
  trend = "neutral",
  subtitle,
}: KpiCardProps) {
  const trendColor =
    trend === "up" ? "text-success" : trend === "down" ? "text-danger" : "text-text-muted";
  const TrendIcon =
    trend === "up" ? TrendingUp : trend === "down" ? AlertCircle : TrendingUp;
  const hasTrend = change != null && changeLabel;

  return (
    <Card className="h-full">
      <CardHeader className="flex flex-row items-center justify-between py-5">
        <div>
          <CardTitle className="text-sm font-medium text-text-muted">{title}</CardTitle>
          <div className="text-2xl font-bold text-text mt-1 tracking-tight">{value}</div>
          {subtitle && <p className="text-xs text-text-muted mt-0.5">{subtitle}</p>}
        </div>
        <div className="w-10 h-10 rounded-xl bg-primary/5 flex items-center justify-center text-primary">
          <Icon className="w-5 h-5" />
        </div>
      </CardHeader>
      {hasTrend && (
        <CardContent className="pt-0 pb-5">
          <div className="flex items-center gap-1 text-xs">
            <TrendIcon className={`w-3 h-3 ${trendColor}`} />
            <span className={cn("font-medium", trendColor)}>
              {change}% {changeLabel}
            </span>
          </div>
        </CardContent>
      )}
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/*  KPI Cards                                                         */
/* ------------------------------------------------------------------ */

const kpiCards: KpiCardProps[] = [
  {
    title: "New Leads",
    value: dashboardStats.newLeads,
    change: 12,
    changeLabel: "vs last month",
    icon: Mail,
    trend: "up",
    subtitle: "New conversations started",
  },
  {
    title: "Leads by Stage",
    value: dashboardStats.totalLeads,
    change: 8,
    changeLabel: "total pipeline",
    icon: Users,
    trend: "neutral",
    subtitle: "Across all pipeline stages",
  },
  {
    title: "Follow-ups Due",
    value: followUps.length,
    change: undefined,
    icon: Clock,
    trend: "neutral",
    subtitle: "Requiring your attention",
  },
  {
    title: "Upcoming Bookings",
    value: dashboardStats.upcomingBookings,
    change: -2,
    changeLabel: "vs last month",
    icon: Calendar,
    trend: "down",
    subtitle: "Scheduled appointments",
  },
  {
    title: "Messages Sent",
    value: dashboardStats.messagesSent,
    change: 24,
    changeLabel: "vs last month",
    icon: Send,
    trend: "up",
    subtitle: "WhatsApp messages delivered",
  },
];

/* ------------------------------------------------------------------ */
/*  Skeleton variants                                                 */
/* ------------------------------------------------------------------ */

function KpiSkeleton() {
  return (
    <Card className="h-full">
      <div className="h-8 w-48 rounded-md bg-surface mb-4 animate-skeleton" />
      <div className="h-10 w-32 rounded-md bg-surface mb-2 animate-skeleton" />
      <div className="h-5 w-24 rounded-md bg-surface animate-skeleton" />
    </Card>
  );
}

function ChartSkeleton({ height = "h-[300px]", className }: { height?: string; className?: string }) {
  return (
    <Card className={cn("h-full", className)}>
      <div className={`${height} w-full rounded-xl bg-surface animate-skeleton`} />
    </Card>
  );
}

function ListSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 py-3 border-b border-border/50 last:border-0">
          <SkeletonCircle className="w-10 h-10" />
          <div className="flex-1 min-w-0 space-y-1">
            <div className="h-4 w-3/4 rounded-md bg-surface animate-skeleton" />
            <div className="h-3 w-1/2 rounded-md bg-surface animate-skeleton" />
          </div>
          <div className="h-4 w-20 rounded-md bg-surface animate-skeleton" />
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Chart wrappers                                                    */
/* ------------------------------------------------------------------ */

function LeadAcquisitionChart() {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="font-semibold">Lead Acquisition</CardTitle>
        <CardDescription className="text-sm text-text-muted">
          New leads over the last 7 days
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[280px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#64748B" }} />
              <YAxis tick={{ fontSize: 11, fill: "#64748B" }} />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="leads"
                stroke="#059669"
                strokeWidth={2}
                dot={{ fill: "#059669", strokeWidth: 0 }}
                activeDot={{ r: 4, fill: "#059669", stroke: "#ffffff", strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

function LeadsByStageChart() {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="font-semibold">Leads by Pipeline Stage</CardTitle>
        <CardDescription className="text-sm text-text-muted">
          Distribution across all stages
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[280px] w-full flex items-center justify-center">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={leadDistribution}
                cx="50%"
                cy="50%"
                innerRadius={70}
                outerRadius={95}
                fill="#8884d8"
                dataKey="value"
              >
                {leadDistribution.map((entry, index) => (
                  <Cell key={`cell-${index}`} color={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="grid grid-cols-5 gap-2 mt-4">
          {leadDistribution.map((item) => (
            <div
              key={item.name}
              className="flex items-center gap-2 text-[10px]"
            >
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: item.color }}
              />
              <span className="truncate text-text-muted">{item.name}</span>
              <span className="ml-auto text-text font-medium">{item.value}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function MessageActivityChart() {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="font-semibold">Conversation Activity</CardTitle>
        <CardDescription className="text-sm text-text-muted">
          WhatsApp messages sent vs received
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[280px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={messageActivity}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#64748B" }} />
              <YAxis tick={{ fontSize: 11, fill: "#64748B" }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="sent" fill="#059669" radius={[4, 4, 0, 0]} />
              <Bar dataKey="received" fill="#64748B" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/*  List sections                                                     */
/* ------------------------------------------------------------------ */

function RecentConversationsList() {
  return (
    <Card>
      <CardHeader className="flex items-center justify-between">
        <CardTitle className="font-semibold">Recent Conversations</CardTitle>
        <Button variant="ghost" size="sm" asChild>
          <a href="/inbox">View all</a>
        </Button>
      </CardHeader>
      <CardContent className="p-0">
        <div className="divide-y divide-border/50">
          {recentConversations.map((conv) => (
            <div
              key={conv.id}
              className="flex items-center justify-between py-4 px-4 last:pb-0 hover:bg-surface-hover transition-colors"
            >
              <div className="flex items-center gap-3">
                <Avatar
                  alt={conv.contactName}
                  className="w-8 h-8"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-text truncate">
                    {conv.contactName}
                  </p>
                  <p className="text-xs text-text-muted truncate">
                    {conv.lastMessage}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-text-muted">{conv.timestamp}</span>
                {conv.unread && (
                  <div className="w-2 h-2 rounded-full bg-primary" />
                )}
              </div>
            </div>
          ))}
          {recentConversations.length === 0 && (
            <EmptyState
              icon={<Phone className="w-8 h-8 text-text-light" />}
              title="No recent conversations"
              description="Start messaging your contacts from the Inbox."
            />
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function UpcomingBookingsList() {
  return (
    <Card>
      <CardHeader className="flex items-center justify-between">
        <CardTitle className="font-semibold">Upcoming Appointments</CardTitle>
        <Button variant="ghost" size="sm" asChild>
          <a href="/bookings">View all</a>
        </Button>
      </CardHeader>
      <CardContent className="p-0">
        <div className="divide-y divide-border/50">
          {upcomingBookings.filter((b) => b.status === "upcoming").map((booking) => (
            <div
              key={booking.id}
              className="flex items-center justify-between py-4 px-4 last:pb-0 hover:bg-surface-hover transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center text-primary text-sm font-medium">
                  {booking.contact.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-text truncate">
                    {booking.contact}
                  </p>
                  <p className="text-xs text-text-muted truncate">{booking.service}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="text-xs text-text-muted">
                  {booking.date} • {booking.time}
                </div>
                <Badge
                  variant="default"
                  className="text-[10px] px-2 py-1"
                  style={{
                    backgroundColor:
                      "#059669" + "20",
                    color: "#059669",
                  }}
                >
                  {booking.status}
                </Badge>
              </div>
            </div>
          ))}
          {upcomingBookings.filter((b) => b.status === "upcoming").length === 0 && (
            <EmptyState
              icon={<Calendar className="w-8 h-8 text-text-light" />}
              title="No upcoming appointments"
              description="All caught up — no bookings scheduled."
            />
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function FollowUpsList() {
  return (
    <Card>
      <CardHeader className="flex items-center justify-between">
        <CardTitle className="font-semibold">Follow-ups Due</CardTitle>
        <Button variant="ghost" size="sm" asChild>
          <a href="/contacts">View all</a>
        </Button>
      </CardHeader>
      <CardContent className="p-0">
        <div className="divide-y divide-border/50">
          {followUps.map((followUp) => (
            <div
              key={followUp.id}
              className="flex items-center justify-between py-4 px-4 last:pb-0 hover:bg-surface-hover transition-colors"
            >
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className="w-2 h-2 rounded-full bg-warning shrink-0" />
                <div>
                  <p className="text-sm font-medium text-text truncate">
                    {followUp.contactName}
                  </p>
                  <p className="text-xs text-text-muted truncate">{followUp.time}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-[10px]">
                  {followUp.stage}
                </Badge>
                <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
                  <Clock className="w-3 h-3" />
                </Button>
              </div>
            </div>
          ))}
          {followUps.length === 0 && (
            <EmptyState
              icon={<Clock className="w-8 h-8 text-text-light" />}
              title="No follow-ups due"
              description="You're all caught up on follow-ups."
            />
          )}
        </div>
      </CardContent>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/*  Main page                                                         */
/* ------------------------------------------------------------------ */

export default function DashboardPage() {
  const [viewState, setViewState] = useState<ViewState>("loading");
  const [dateRange, setDateRange] = useState("Last 7 days");

  // Simulate data fetching from a backend API
  // In production, replace this with real API calls via src/services/
  useEffect(() => {
    const timer = setTimeout(() => {
      setViewState("data");
    }, 600);
    return () => clearTimeout(timer);
  }, []);

  const handleRefresh = useCallback(() => {
    setViewState("loading");
    const timer = setTimeout(() => {
      setViewState("data");
    }, 600);
    return () => clearTimeout(timer);
  }, []);

  const handleRetry = useCallback(() => {
    setViewState("loading");
    const timer = setTimeout(() => {
      setViewState("data");
    }, 600);
    return () => clearTimeout(timer);
  }, []);

  const dateRangeOptions = ["Last 7 days", "Last 30 days", "Last 90 days", "This month"];

  if (viewState === "loading") {
    return (
      <DashboardLayout title="Dashboard" breadcrumb={["Home", "Dashboard"]}>
        <div className="space-y-8">
          {/* Header skeleton */}
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
            <div className="flex-1 space-y-4">
              <div className="h-6 w-1/3 rounded-md bg-surface animate-skeleton" />
              <div className="h-4 w-1/2 rounded-md bg-surface animate-skeleton" />
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" disabled>
                <RefreshCw className="w-4 h-4 animate-spin mr-2" />
                Refreshing...
              </Button>
            </div>
          </div>

          {/* KPI skeletons */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
            {[1, 2, 3, 4, 5].map((i) => (
              <KpiSkeleton key={i} />
            ))}
          </div>

          {/* Chart skeletons */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <ChartSkeleton key="chart1" className="lg:col-span-2" />
            <ChartSkeleton key="chart2" />
          </div>

          {/* List skeletons */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="lg:col-span-2">
              <ListSkeleton />
            </div>
            <ListSkeleton />
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (viewState === "error") {
    return (
      <DashboardLayout title="Dashboard" breadcrumb={["Home", "Dashboard"]}>
        <div className="flex flex-col items-center justify-center h-full text-center">
          <AlertCircle className="w-12 h-12 text-danger mb-4" />
          <h2 className="text-lg font-semibold text-text mb-2">
            Something went wrong
          </h2>
          <p className="text-text-muted mb-6">
            We couldn't load your dashboard data. Please try again.
          </p>
          <Button onClick={handleRetry} className="w-48">
            Try again
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  if (viewState === "empty") {
    return (
      <DashboardLayout title="Dashboard" breadcrumb={["Home", "Dashboard"]}>
        <div className="flex flex-col items-center justify-center h-full">
          <EmptyState
            icon={
              <div className="w-16 h-16 rounded-xl bg-surface flex items-center justify-center text-text-light">
                <Users className="w-8 h-8" />
              </div>
            }
            title="No data available"
            description="Your dashboard data is currently empty."
            action={
              <Button variant="outline">Refresh</Button>
            }
          />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Dashboard" breadcrumb={["Home", "Dashboard"]}>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-text">Good morning, Sarah.</h2>
            <p className="text-text-muted">
              Here's what's happening with your WhatsApp CRM today.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-light" />
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="w-48 pl-8 pr-3 py-2 rounded-lg border border-border bg-surface text-sm focus:outline-none focus:ring-1 focus:ring-border-focus transition-colors"
              >
                {dateRangeOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              className="flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh
            </Button>
            <Button variant="ghost" size="sm">
              <MoreHorizontal className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
          {kpiCards.map((card) => (
            <KpiCard key={card.title} {...card} />
          ))}
        </div>

        {/* Analytics Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <LeadAcquisitionChart />
          </div>
          <LeadsByStageChart />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <MessageActivityChart />
        </div>

        {/* Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="lg:col-span-2">
            <RecentConversationsList />
          </div>
          <div>
            <UpcomingBookingsList />
            <FollowUpsList />
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
