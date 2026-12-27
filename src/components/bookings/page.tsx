"use client";

import { useCallback, useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import {
  RefreshCw,
  Plus,
  Filter,
  Download,
  Upload,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Pagination } from "@/components/ui/pagination";
import { Dialog } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import {
  getBookings,
  getServices,
  createBooking,
  updateBooking,
  cancelBooking,
  rescheduleBooking,
  completeBooking,
  getBookingStats,
  type BookingListParams,
  type BookingFilters,
} from "@/lib/services/bookings";
import { BookingCalendar } from "@/components/bookings/booking-calendar";
import { BookingList } from "@/components/bookings/booking-list";
import { BookingForm } from "@/components/bookings/booking-form";
import { BookingDialog } from "@/components/bookings/booking-dialog";
import type { Booking } from "@/types";
import { ToastContainer } from "@/components/ui/toast";
import { useToast } from "@/components/ui/use-toast";

const STATUS_OPTIONS = [
  { value: "upcoming", label: "Upcoming" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
  { value: "pending", label: "Pending" },
];

export default function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [filters, setFilters] = useState<Record<string, string | null>>({});
  const [sort, setSort] = useState<{ field: string; direction: "asc" | "desc" }>({
    field: "date",
    direction: "asc",
  });
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<{
    total: number;
    upcoming: number;
    completed: number;
    cancelled: number;
    pending: number;
  }>({ total: 0, upcoming: 0, completed: 0, cancelled: 0, pending: 0 });
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editBooking, setEditBooking] = useState<Booking | null>(null);
  const [viewBooking, setViewBooking] = useState<Booking | null>(null);
  const [calendarView, setCalendarView] = useState<"month" | "week" | "day" | "list">("month");
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const { toast } = useToast();

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    try {
      const params: BookingListParams = {
        page,
        pageSize,
        filters: filters as unknown as BookingFilters,
        sort: sort as { field: "date" | "time" | "contactName" | "status" | "service"; direction: "asc" | "desc" },
      };
      const data = await getBookings(params);
      setBookings(data.bookings);
      setTotal(data.total);
      setPage(data.page);
      setPageSize(data.pageSize);
    } catch {
      toast({ title: "Error", variant: "destructive", description: "Failed to load bookings" });
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, filters, sort, toast]);

  const fetchStats = useCallback(async () => {
    try {
      const data = await getBookingStats();
      setStats(data);
    } catch {
      // Stats are optional - don't show error toast
    }
  }, [toast]);

  const fetchServices = useCallback(async () => {
    try {
      const data = await getServices();
      setServices(data);
    } catch {
      toast({ title: "Error", variant: "destructive", description: "Failed to load services" });
    }
  }, [toast]);

  useEffect(() => {
    fetchBookings();
    fetchStats();
    fetchServices();
  }, [fetchBookings, fetchStats, fetchServices]);

  const handleFilterChange = (key: string, value: string | null) => {
    setFilters((prev) => {
      if (value === null || value === "") {
        const { [key]: _, ...rest } = prev;
        return rest;
      }
      return { ...prev, [key]: value };
    });
    setPage(1);
  };

  const handleSortChange = (field: string) => {
    setSort((prev) => ({
      field,
      direction: prev.field === field && prev.direction === "asc" ? "desc" : "asc",
    } as { field: string; direction: "asc" | "desc" }));
  };

  const handleCreateBooking = () => {
    setEditBooking(null);
    setDialogOpen(true);
  };

  const handleEditBooking = (booking: Booking) => {
    setEditBooking(booking);
    setDialogOpen(true);
  };

  const handleViewBooking = (booking: Booking) => {
    setViewBooking(booking);
  };

  const handleDeleteBooking = async (booking: Booking) => {
    if (!window.confirm(`Cancel booking for "${booking.contactName}"?`)) return;
    try {
      await cancelBooking(booking.id);
      toast({ title: "Cancelled", description: "Booking has been cancelled" });
      setSelectedIds(new Set());
      fetchBookings();
      fetchStats();
    } catch {
      toast({ title: "Error", variant: "destructive", description: "Failed to cancel booking" });
    }
  };

  const handleRescheduleBooking = async (booking: Booking) => {
    // Reschedule opens the edit form with the booking pre-filled
    setEditBooking(booking);
    setDialogOpen(true);
  };

  const handleCompleteBooking = async (booking: Booking) => {
    try {
      await completeBooking(booking.id);
      toast({ title: "Completed", description: "Booking marked as completed" });
      fetchBookings();
      fetchStats();
    } catch {
      toast({ title: "Error", variant: "destructive", description: "Failed to complete booking" });
    }
  };

  const handleSaveBooking = async (data: any) => {
    try {
      if (editBooking) {
        await updateBooking(editBooking.id, data);
        toast({ title: "Updated", description: "Booking has been updated" });
      } else {
        await createBooking(data);
        toast({ title: "Created", description: "Booking has been created" });
      }
      setDialogOpen(false);
      setEditBooking(null);
      fetchBookings();
      fetchStats();
    } catch {
      toast({ title: "Error", variant: "destructive", description: "Failed to save booking" });
    }
  };

  const handleSelectChange = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(new Set(bookings.map((b) => b.id)));
    } else {
      setSelectedIds(new Set<string>());
    }
  };

  const handleBulkAction = async (action: string) => {
    if (selectedIds.size === 0) return;
    try {
      if (action === "cancel") {
        await Promise.all([...selectedIds].map((id) => cancelBooking(id)));
        toast({ title: "Cancelled", description: `${selectedIds.size} booking(s) cancelled` });
      }
      setSelectedIds(new Set<string>());
      fetchBookings();
      fetchStats();
    } catch {
      toast({ title: "Error", variant: "destructive", description: "Failed to perform bulk action" });
    }
  };

  const handleDateSelect = (date: string) => {
    setSelectedDate(date);
    setCalendarView("day");
  };

  return (
    <DashboardLayout title="Bookings & Appointments" breadcrumb={["Home", "Bookings"]}>
      <ToastContainer />
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-text">Bookings & Appointments</h2>
            <p className="text-text-muted">
              Manage customer appointments and scheduling
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button onClick={handleCreateBooking}>
              <Plus className="w-4 h-4 mr-2" /> Create Booking
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="p-4 rounded-xl border border-border bg-surface">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-text-muted font-medium">Total Bookings</p>
                <p className="text-2xl font-bold text-text">{stats.total}</p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
              </div>
            </div>
          </div>
          <div className="p-4 rounded-xl border border-border bg-surface">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-text-muted font-medium">Upcoming</p>
                <p className="text-2xl font-bold text-text">{stats.upcoming}</p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-success/10 flex items-center justify-center text-success">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              </div>
            </div>
          </div>
          <div className="p-4 rounded-xl border border-border bg-surface">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-text-muted font-medium">Completed</p>
                <p className="text-2xl font-bold text-text">{stats.completed}</p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-secondary/10 flex items-center justify-center text-secondary">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
              </div>
            </div>
          </div>
          <div className="p-4 rounded-xl border border-border bg-surface">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-text-muted font-medium">Cancelled</p>
                <p className="text-2xl font-bold text-text">{stats.cancelled}</p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-destructive/10 flex items-center justify-center text-destructive">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </div>
            </div>
          </div>
          {stats.pending > 0 && (
            <div className="p-4 rounded-xl border border-border bg-surface">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-text-muted font-medium">Pending</p>
                  <p className="text-2xl font-bold text-text">{stats.pending}</p>
                </div>
                <div className="w-10 h-10 rounded-lg bg-warning/10 flex items-center justify-center text-warning">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Calendar + List */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Calendar */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-text-muted uppercase tracking-wider">Calendar</h3>
              <div className="flex gap-1">
                {["month", "week", "day", "list"].map((v) => (
                  <button
                    key={v}
                    onClick={() => setCalendarView(v as "month" | "week" | "day" | "list")}
                    className={cn(
                      "px-2 py-1 text-[10px] font-medium rounded-md transition-colors",
                      calendarView === v
                        ? "bg-primary text-white"
                        : "text-text-muted hover:bg-surface-hover",
                    )}
                  >
                    {v.charAt(0).toUpperCase() + v.slice(1)}
                  </button>
                ))}
              </div>
            </div>
            <BookingCalendar
              bookings={bookings}
              selectedDate={selectedDate || undefined}
              onDateSelect={handleDateSelect}
              onBookingClick={handleViewBooking}
              loading={loading}
            />
          </div>

          {/* Booking List */}
          <div className="flex-1 min-h-0">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-text-muted uppercase tracking-wider">Booking List</h3>
              {selectedIds.size > 0 && (
                <Button variant="destructive" size="sm" onClick={() => handleBulkAction("cancel")}>
                  Cancel Selected ({selectedIds.size})
                </Button>
              )}
            </div>
            <BookingList
              bookings={bookings}
              loading={loading}
              onView={handleViewBooking}
              onEdit={handleEditBooking}
              onReschedule={handleRescheduleBooking}
              onCancel={handleDeleteBooking}
              onComplete={handleCompleteBooking}
              selectedIds={selectedIds}
              onSelectChange={handleSelectChange}
              onSelectAll={handleSelectAll}
              onBulkAction={handleBulkAction}
            />
            <div className="flex items-center justify-between mt-4">
              <div className="text-sm text-text-muted">
                Showing {((page - 1) * pageSize + 1)} to {Math.min(page * pageSize, total)} of {total} results
              </div>
              <Pagination
                page={page}
                pageSize={pageSize}
                total={total}
                onPageChange={(newPage) => {
                  setPage(newPage);
                  fetchBookings();
                }}
              />
            </div>
          </div>
        </div>

        {/* Booking Form Dialog */}
        <Dialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          title={editBooking ? "Edit Booking" : "Create Booking"}
          description={editBooking ? `Edit appointment for ${editBooking.contactName}` : "Schedule a new appointment"}
        >
          <BookingForm
            open={dialogOpen}
            onOpenChange={setDialogOpen}
            booking={editBooking}
            contacts={[]} // Contacts loaded from backend
            services={services}
            onSave={handleSaveBooking}
            loading={loading}
          />
        </Dialog>

        {/* Booking Details Dialog */}
        <Dialog
          open={!!viewBooking}
          onOpenChange={(open) => {
            if (!open) setViewBooking(null);
          }}
          title="Booking Details"
          description={`Appointment for ${viewBooking?.contactName}`}
        >
          <BookingDialog
            open={!!viewBooking}
            onOpenChange={(open) => {
              if (!open) setViewBooking(null);
            }}
            booking={viewBooking}
            onEdit={handleEditBooking}
            onReschedule={handleRescheduleBooking}
            onCancel={handleDeleteBooking}
            onComplete={handleCompleteBooking}
            loading={loading}
          />
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
