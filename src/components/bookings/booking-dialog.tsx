"use client";

import { useState } from "react";
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  CheckCircle2,
  X,
  ChevronRight,
  Edit3,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import type { Booking } from "@/types";

const STATUS_CONFIG: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "success" | "warning" | "info" }> = {
  upcoming: { label: "Upcoming", variant: "success" },
  completed: { label: "Completed", variant: "secondary" },
  cancelled: { label: "Cancelled", variant: "destructive" },
  pending: { label: "Pending", variant: "warning" },
};

interface BookingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  booking: Booking | null;
  onEdit?: (booking: Booking) => void;
  onReschedule?: (booking: Booking) => void;
  onCancel?: (booking: Booking) => void;
  onComplete?: (booking: Booking) => void;
  loading?: boolean;
}

export function BookingDialog({
  open,
  onOpenChange,
  booking,
  onEdit,
  onReschedule,
  onCancel,
  onComplete,
  loading = false,
}: BookingDialogProps) {
  if (!open || !booking) return null;

  const status = STATUS_CONFIG[booking.status] || STATUS_CONFIG.upcoming;
  const contactName = booking.contactName || booking.contact || "Unknown contact";

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Booking Details"
      description={`Appointment for ${contactName}`}
    >
      <div className="space-y-6">
        {/* Customer Info */}
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-semibold text-lg">
            {contactName.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-bold text-text">{contactName}</h3>
            <p className="text-text-muted">{booking.contactPhone}</p>
          </div>
          <Badge variant={status.variant} className="text-xs px-2 py-1">
            {status.label}
          </Badge>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-text-muted uppercase tracking-wider">Service</p>
            <p className="text-sm text-text">{booking.service}</p>
          </div>
          <div className="space-y-2">
            <p className="text-xs font-semibold text-text-muted uppercase tracking-wider">Date</p>
            <p className="text-sm text-text">{booking.date}</p>
          </div>
          <div className="space-y-2">
            <p className="text-xs font-semibold text-text-muted uppercase tracking-wider">Time</p>
            <p className="text-sm text-text">{booking.time}</p>
          </div>
          <div className="space-y-2">
            <p className="text-xs font-semibold text-text-muted uppercase tracking-wider">Assigned Staff</p>
            <p className="text-sm text-text">—</p>
          </div>
        </div>

        {/* Notes */}
        {booking.notes && (
          <div className="space-y-2">
            <p className="text-xs font-semibold text-text-muted uppercase tracking-wider">Notes</p>
            <p className="text-sm text-text-muted">{booking.notes}</p>
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-wrap gap-2 pt-4 border-t border-border/50">
          {booking.status === "upcoming" && (
            <>
              <Button variant="outline" size="sm" onClick={() => onReschedule?.(booking)} disabled={loading}>
                <Clock className="w-3 h-3 mr-1" />
                Reschedule
              </Button>
              <Button size="sm" onClick={() => onComplete?.(booking)} disabled={loading}>
                <CheckCircle2 className="w-3 h-3 mr-1" />
                Mark Completed
              </Button>
              <Button variant="outline" size="sm" onClick={() => onEdit?.(booking)} disabled={loading}>
                <Edit3 className="w-3 h-3 mr-1" />
                Edit Details
              </Button>
              <Button variant="destructive" size="sm" onClick={() => onCancel?.(booking)} disabled={loading}>
                <X className="w-3 h-3 mr-1" />
                Cancel Booking
              </Button>
            </>
          )}
          {booking.status !== "upcoming" && (
            <>
              <Button variant="outline" size="sm" onClick={() => onEdit?.(booking)} disabled={loading}>
                <Edit3 className="w-3 h-3 mr-1" />
                Edit Details
              </Button>
              {booking.status === "cancelled" && (
                <Button variant="outline" size="sm" onClick={() => onReschedule?.(booking)} disabled={loading}>
                  <Clock className="w-3 h-3 mr-1" />
                  Rebook
                </Button>
              )}
            </>
          )}
          <Button variant="ghost" size="sm" onClick={() => onOpenChange(false)}>
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
