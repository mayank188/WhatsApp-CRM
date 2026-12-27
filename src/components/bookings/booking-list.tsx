"use client";

import {
  ChevronRight,
  Phone,
  Mail,
  MapPin,
  Clock,
  MoreHorizontal,
  Edit3,
  Trash2,
  CheckCircle2,
  X,
  User as UserIcon,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import type { Booking } from "@/types";

const STATUS_CONFIG: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "success" | "warning" | "info" }> = {
  upcoming: { label: "Upcoming", variant: "success" },
  completed: { label: "Completed", variant: "secondary" },
  cancelled: { label: "Cancelled", variant: "destructive" },
  pending: { label: "Pending", variant: "warning" },
};

interface BookingListProps {
  bookings: Booking[];
  loading?: boolean;
  onView?: (booking: Booking) => void;
  onEdit?: (booking: Booking) => void;
  onReschedule?: (booking: Booking) => void;
  onCancel?: (booking: Booking) => void;
  onComplete?: (booking: Booking) => void;
  selectedIds?: Set<string>;
  onSelectChange?: (id: string) => void;
  onSelectAll?: (checked: boolean) => void;
  onBulkAction?: (action: string) => void;
}

const SOURCE_ICONS: Record<string, LucideIcon> = {
  Website: MapPin,
  "Facebook Ad": Phone,
  Referral: UserIcon,
  Instagram: Phone,
  "Google Search": Phone,
  LinkedIn: Phone,
};



export function BookingList({
  bookings,
  loading,
  onView,
  onEdit,
  onReschedule,
  onCancel,
  onComplete,
  selectedIds,
  onSelectChange,
  onSelectAll,
  onBulkAction,
}: BookingListProps) {
  if (loading) {
    return (
      <div className="flex-1 overflow-y-auto p-6">
        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex items-center gap-4 py-4 border-b border-border/50 last:border-0">
              <div className="w-8 h-8 rounded-full bg-surface animate-skeleton" />
              <div className="flex-1 min-w-0 space-y-2">
                <div className="h-4 w-1/2 rounded-md bg-surface animate-skeleton" />
                <div className="h-3 w-1/3 rounded-md bg-surface animate-skeleton" />
                <div className="h-3 w-1/4 rounded-md bg-surface animate-skeleton" />
                <div className="h-3 w-1/5 rounded-md bg-surface animate-skeleton" />
              </div>
              <div className="h-4 w-20 rounded-md bg-surface animate-skeleton" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (bookings.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
        <CalendarEmpty className="w-16 h-16 text-text-light mb-4" />
        <h3 className="text-lg font-semibold text-text mb-2">No bookings found</h3>
        <p className="text-text-muted max-w-xs mb-6">
          Try adjusting your filters or create a new booking.
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-surface/50 sticky top-0 z-10">
            <th className="text-left px-4 py-3 text-xs font-medium text-text-muted w-8">
              {selectedIds && (
                <input
                  type="checkbox"
                  checked={
                    selectedIds.size > 0 &&
                    selectedIds.size === bookings.length
                  }
                  onChange={(e) => onSelectAll?.(e.target.checked)}
                  className="w-4 h-4 rounded text-primary"
                />
              )}
            </th>
            <th className="text-left px-4 py-3 text-xs font-medium text-text-muted">Customer</th>
            <th className="text-left px-4 py-3 text-xs font-medium text-text-muted">Phone</th>
            <th className="text-left px-4 py-3 text-xs font-medium text-text-muted">Service</th>
            <th className="text-left px-4 py-3 text-xs font-medium text-text-muted">Date</th>
            <th className="text-left px-4 py-3 text-xs font-medium text-text-muted">Time</th>
            <th className="text-left px-4 py-3 text-xs font-medium text-text-muted">Status</th>
            <th className="text-left px-4 py-3 text-xs font-medium text-text-muted">Staff</th>
            <th className="text-right px-4 py-3 text-xs font-medium text-text-muted">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/50">
          {bookings.map((booking) => {
            const status = STATUS_CONFIG[booking.status] || STATUS_CONFIG.upcoming;
            const isSelected = selectedIds?.has(booking.id);

            return (
              <tr
                key={booking.id}
                className={cn(
                  "group hover:bg-surface-hover transition-colors",
                  isSelected ? "bg-primary/5" : ""
                )}
              >
                <td className="px-4 py-3">
                  {selectedIds && (
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => onSelectChange?.(booking.id)}
                      className="w-4 h-4 rounded text-primary"
                    />
                  )}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3 cursor-pointer" onClick={() => onView?.(booking)}>
                    <Avatar src="" alt={booking.contactName} className="w-8 h-8" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-text truncate">{booking.contactName}</p>
                      <p className="text-xs text-text-muted">{booking.contactPhone}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-text-muted">
                  <Phone className="w-3 h-3 mr-1.5 text-text-light" />
                  {booking.contactPhone}
                </td>
                <td className="px-4 py-3 text-text-muted">
                  <MapPin className="w-3 h-3 mr-1.5 text-text-light" />
                  <span className="truncate block max-w-[140px]">{booking.service}</span>
                </td>
                <td className="px-4 py-3 text-text-muted">
                  <Clock className="w-3 h-3 mr-1.5 text-text-light" />
                  {booking.date}
                </td>
                <td className="px-4 py-3 text-text-muted">{booking.time}</td>
                <td className="px-4 py-3">
                  <Badge variant={status.variant} className="text-[10px] px-2 py-1">
                    {status.label}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-text-muted">—</td>
                <td className="px-4 py-3 text-right">
                  <DropdownMenu
                    open={false}
                    onOpenChange={() => {}}
                    trigger={
                      <button
                        className="p-1.5 text-text-muted hover:text-text hover:bg-surface-hover rounded-md transition-colors"
                        aria-label="More actions"
                      >
                        <MoreHorizontal className="w-4 h-4" />
                      </button>
                    }
                    items={[
                      {
                        label: "View Details",
                        icon: <ChevronRight className="w-4 h-4" />,
                        onClick: () => onView?.(booking),
                      },
                      {
                        label: "Edit",
                        icon: <Edit3 className="w-4 h-4" />,
                        onClick: () => onEdit?.(booking),
                      },
                      {
                        label: "Reschedule",
                        icon: <Clock className="w-4 h-4" />,
                        onClick: () => onReschedule?.(booking),
                      },
                      ...(booking.status === "upcoming"
                        ? [{
                            label: "Mark Completed",
                            icon: <CheckCircle2 className="w-4 h-4" />,
                            onClick: () => onComplete?.(booking),
                          }]
                        : []),
                      {
                        separator: true,
                      },
                      {
                        label: "Cancel",
                        icon: <X className="w-4 h-4 text-danger" />,
                        onClick: () => onCancel?.(booking),
                      },
                    ]}
                  />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function CalendarEmpty(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}
