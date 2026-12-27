"use client";

import { useState, useEffect, useMemo } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Clock,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Booking } from "@/types";

const STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  upcoming: { label: "Upcoming", color: "#059669" },
  completed: { label: "Completed", color: "#64748B" },
  cancelled: { label: "Cancelled", color: "#ef4444" },
};

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

interface BookingCalendarProps {
  bookings: Booking[];
  onDateSelect?: (date: string) => void;
  onBookingClick?: (booking: Booking) => void;
  selectedDate?: string;
  loading?: boolean;
  className?: string;
}

function getMonthDays(year: number, month: number): Date[] {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startDate = new Date(firstDay);
  startDate.setDate(firstDay.getDate() - firstDay.getDay());

  const days: Date[] = [];
  const current = new Date(startDate);
  while (current <= lastDay || current.getDay() !== 0) {
    days.push(new Date(current));
    current.setDate(current.getDate() + 1);
    if (days.length > 42) break;
  }
  return days;
}

function formatDateKey(date: Date): string {
  return date.toISOString().split("T")[0];
}

function getBookingsForDate(bookings: Booking[], dateKey: string): Booking[] {
  return bookings.filter((b) => b.date === dateKey);
}

const safeToday = () => {
  if (typeof window === "undefined") return new Date("2000-01-01");
  return new Date();
};

export function BookingCalendar({
  bookings,
  onDateSelect,
  onBookingClick,
  selectedDate,
  loading = false,
  className,
}: BookingCalendarProps) {
  const [view, setView] = useState<"month" | "week" | "day" | "list">("month");
  const [currentDate, setCurrentDate] = useState<Date>(new Date("2000-01-01"));

  useEffect(() => {
    setCurrentDate(new Date());
  }, []);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const monthDays = getMonthDays(year, month);
  const todayKey = formatDateKey(safeToday());
  const selectedKey = selectedDate || todayKey;

  const bookingsByDate = useMemo(() => {
    const map: Record<string, Booking[]> = {};
    bookings.forEach((b) => {
      if (!map[b.date]) map[b.date] = [];
      map[b.date].push(b);
    });
    return map;
  }, [bookings]);

  const handlePrev = () => {
    setCurrentDate((prev) => {
      const next = new Date(prev);
      next.setMonth(prev.getMonth() - 1);
      return next;
    });
  };

  const handleNext = () => {
    setCurrentDate((prev) => {
      const next = new Date(prev);
      next.setMonth(prev.getMonth() + 1);
      return next;
    });
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  const viewTitle =
    view === "month"
      ? `${MONTHS[month]} ${year}`
      : view === "week"
        ? `Week of ${currentDate.toLocaleDateString(undefined, { month: "short", day: "numeric" })}`
        : view === "day"
          ? currentDate.toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" })
          : "All Bookings";

  if (loading) {
    return (
      <div className={cn("flex flex-col items-center justify-center h-full p-8", className)}>
        <div className="h-8 w-32 rounded-md bg-surface animate-skeleton mb-4" />
        <div className="h-4 w-full rounded-md bg-surface animate-skeleton" />
      </div>
    );
  }

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      {/* View Toggle */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            onClick={handlePrev}
            className="p-2 rounded-md hover:bg-surface-hover text-text-muted transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <h3 className="text-sm font-semibold text-text">{viewTitle}</h3>
          <button
            onClick={handleNext}
            className="p-2 rounded-md hover:bg-surface-hover text-text-muted transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
        <div className="flex gap-1 bg-border rounded-lg p-0.5">
          {["month", "week", "day", "list"].map((v) => (
            <button
              key={v}
              onClick={() => setView(v as "month" | "week" | "day" | "list")}
              className={cn(
                "px-3 py-1.5 text-xs font-medium rounded-md transition-colors",
                view === v
                  ? "bg-primary text-white"
                  : "text-text-muted hover:bg-surface-hover",
              )}
            >
              {v.charAt(0).toUpperCase() + v.slice(1)}
            </button>
          ))}
          <button
            onClick={handleToday}
            className="px-2 py-1.5 text-xs font-medium text-primary hover:bg-surface-hover rounded-md transition-colors"
            title="Today"
          >
            Today
          </button>
        </div>
      </div>

      {view === "month" && (
        <MonthView
          days={monthDays}
          year={year}
          month={month}
          bookingsByDate={bookingsByDate}
          selectedKey={selectedKey}
          todayKey={todayKey}
          onDateClick={onDateSelect}
          onBookingClick={onBookingClick}
        />
      )}
      {view === "week" && (
        <WeekView
          currentDate={currentDate}
          bookingsByDate={bookingsByDate}
          selectedKey={selectedKey}
          todayKey={todayKey}
          onDateClick={onDateSelect}
          onBookingClick={onBookingClick}
        />
      )}
      {view === "day" && (
        <DayView
          date={currentDate}
          bookings={bookingsByDate[formatDateKey(currentDate)] || []}
          onBookingClick={onBookingClick}
        />
      )}
      {view === "list" && (
        <ListView
          bookings={bookings}
          onBookingClick={onBookingClick}
        />
      )}
    </div>
  );
}

interface MonthViewProps {
  days: Date[];
  year: number;
  month: number;
  bookingsByDate: Record<string, Booking[]>;
  selectedKey: string;
  todayKey: string;
  onDateClick?: (date: string) => void;
  onBookingClick?: (booking: Booking) => void;
}

function MonthView({
  days,
  year,
  month,
  bookingsByDate,
  selectedKey,
  todayKey,
  onDateClick,
  onBookingClick,
}: MonthViewProps) {
  const firstDayOfMonth = new Date(year, month, 1).getDay();

  return (
    <div className="border border-border rounded-xl bg-surface overflow-hidden">
      <div className="grid grid-cols-7 border-b border-border">
        {DAYS.map((day) => (
          <div key={day} className="px-2 py-3 text-xs font-semibold text-text-muted text-center uppercase">
            {day}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {days.map((day) => {
          const isCurrentMonth = day.getMonth() === month;
          const dateKey = formatDateKey(day);
          const dayBookings = bookingsByDate[dateKey] || [];
          const isToday = dateKey === todayKey;
          const isSelected = dateKey === selectedKey;

          return (
            <div
              key={dateKey}
              onClick={() => onDateClick?.(dateKey)}
              className={cn(
                "min-h-[80px] p-2 border-b border-r border-border/50 last:border-r-0 text-center cursor-pointer hover:bg-surface-hover transition-colors",
                isCurrentMonth ? "text-text" : "text-text-light",
                isToday && "ring-1 ring-primary",
                isSelected && "bg-primary/10",
                !isCurrentMonth && "text-text-light/50",
              )}
            >
              <div className="text-xs font-medium mb-1">{day.getDate()}</div>
              {isToday && (
                <span className="text-[10px] text-primary font-medium">Today</span>
              )}
              <div className="flex gap-1 justify-center mt-1">
                {dayBookings.slice(0, 3).map((b) => (
                  <div
                    key={b.id}
                    className="w-2 h-2 rounded-full"
                    style={{
                      backgroundColor:
                        STATUS_CONFIG[b.status]?.color || "#64748B",
                    }}
                  />
                ))}
                {dayBookings.length > 3 && (
                  <div className="w-2 h-2 rounded-full bg-text-light" />
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface WeekViewProps {
  currentDate: Date;
  bookingsByDate: Record<string, Booking[]>;
  selectedKey: string;
  todayKey: string;
  onDateClick?: (date: string) => void;
  onBookingClick?: (booking: Booking) => void;
}

function WeekView({
  currentDate,
  bookingsByDate,
  selectedKey,
  todayKey,
  onDateClick,
  onBookingClick,
}: WeekViewProps) {
  const startOfWeek = new Date(currentDate);
  startOfWeek.setDate(currentDate.getDate() - currentDate.getDay());

  const weekDays: Date[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(startOfWeek);
    d.setDate(startOfWeek.getDate() + i);
    weekDays.push(d);
  }

  return (
    <div className="border border-border rounded-xl bg-surface overflow-hidden">
      <div className="grid grid-cols-7 border-b border-border">
        {weekDays.map((day) => {
          const dateKey = formatDateKey(day);
          const isToday = dateKey === todayKey;
          const isSelected = dateKey === selectedKey;
          const dayBookings = bookingsByDate[dateKey] || [];

          return (
            <div
              key={dateKey}
              onClick={() => onDateClick?.(dateKey)}
              className={cn(
                "flex flex-col px-2 py-3 border-r border-border/50 last:border-r-0 text-center cursor-pointer hover:bg-surface-hover transition-colors",
                isToday && "ring-1 ring-primary",
                isSelected && "bg-primary/10",
              )}
            >
              <div className="text-xs font-semibold text-text-muted mb-1">
                {day.toLocaleDateString(undefined, { weekday: "short" })}
              </div>
              <div className="text-sm font-medium text-text">{day.getDate()}</div>
              {isToday && (
                <span className="text-[10px] text-primary font-medium mt-0.5">
                  Today
                </span>
              )}
              <div className="flex gap-1 justify-center mt-1">
                {dayBookings.slice(0, 3).map((b) => (
                  <div
                    key={b.id}
                    className="w-2 h-2 rounded-full"
                    style={{
                      backgroundColor:
                        STATUS_CONFIG[b.status]?.color || "#64748B",
                    }}
                  />
                ))}
                {dayBookings.length > 3 && (
                  <div className="w-2 h-2 rounded-full bg-text-light" />
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface DayViewProps {
  date: Date;
  bookings: Booking[];
  onBookingClick?: (booking: Booking) => void;
}

function DayView({ date, bookings, onBookingClick }: DayViewProps) {
  const dateKey = formatDateKey(date);

  return (
    <div className="border border-border rounded-xl bg-surface">
      <div className="px-4 py-3 border-b border-border bg-surface/50">
        <h4 className="text-sm font-semibold text-text">
          {date.toLocaleDateString(undefined, {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </h4>
        <p className="text-xs text-text-muted">{bookings.length} appointment(s)</p>
      </div>
      <div className="divide-y divide-border/50">
        {bookings.length > 0 ? (
          bookings.map((b) => (
            <div
              key={b.id}
              onClick={() => onBookingClick?.(b)}
              className="cursor-pointer px-4 py-3 hover:bg-surface-hover transition-colors flex items-center gap-4"
            >
              <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center text-primary text-sm font-medium">
                {b.contactName?.charAt(0) || "?"}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-text truncate">{b.contactName || "Unknown"}</p>
                <p className="text-xs text-text-muted">{b.service}</p>
              </div>
              <div className="text-xs text-text-muted">{b.time}</div>
              <Badge
                variant={b.status === "upcoming" ? "success" : "secondary"}
                className="text-[10px] px-2 py-1"
              >
                {b.status}
              </Badge>
            </div>
          ))
        ) : (
          <div className="px-4 py-12 text-center text-text-muted">
            <Clock className="w-12 h-12 mb-2 opacity-50" />
            <p>No appointments scheduled</p>
          </div>
        )}
      </div>
    </div>
  );
}

interface ListViewProps {
  bookings: Booking[];
  onBookingClick?: (booking: Booking) => void;
}

function ListView({ bookings, onBookingClick }: ListViewProps) {
  // Group by date
  const grouped: Record<string, Booking[]> = {};
  bookings.forEach((b) => {
    if (!grouped[b.date]) grouped[b.date] = [];
    grouped[b.date].push(b);
  });

  const sortedDates = Object.keys(grouped).sort();

  return (
    <div className="space-y-1">
      {sortedDates.map((dateKey) => (
        <div key={dateKey} className="border border-border rounded-xl bg-surface overflow-hidden">
          <div className="px-4 py-3 border-b border-border bg-surface/50">
            <p className="text-xs font-semibold text-text-muted uppercase">
              {new Date(dateKey).toLocaleDateString(undefined, {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          </div>
          <div className="divide-y divide-border/50">
            {grouped[dateKey].map((b) => (
              <div
                key={b.id}
                onClick={() => onBookingClick?.(b)}
                className="cursor-pointer px-4 py-3 hover:bg-surface-hover transition-colors flex items-center justify-between"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-text truncate">{b.contactName}</p>
                  <p className="text-xs text-text-muted flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {b.time} • {b.service}
                  </p>
                </div>
                <Badge
                  variant={b.status === "upcoming" ? "success" : b.status === "cancelled" ? "destructive" : "secondary"}
                  className="text-[10px] px-2 py-1"
                >
                  {b.status}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
