"use client";

import { useState, useEffect } from "react";
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  User as UserIcon,
  Calendar,
  X,
  ChevronRight,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Service } from "@/types";

interface BookingFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  booking?: any;
  contacts: any[];
  services: Service[];
  onSave: (data: any) => Promise<void>;
  loading?: boolean;
}

interface FormErrors {
  contactId?: string;
  serviceId?: string;
  date?: string;
  time?: string;
}

export function BookingForm({
  open,
  onOpenChange,
  booking,
  contacts,
  services,
  onSave,
  loading = false,
}: BookingFormProps) {
  const isEdit = !!booking;
  const [formData, setFormData] = useState({
    contactId: booking?.contactId || "",
    serviceId: booking?.serviceId || "",
    date: booking?.date || "",
    time: booking?.time || "",
    notes: booking?.notes || "",
  });
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [errors, setErrors] = useState<FormErrors>({});
  const [slotLoading, setSlotLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string | null>(booking?.date || null);

  const [minTime, setMinTime] = useState("09:00");
  const [maxTime, setMaxTime] = useState("17:00");

  useEffect(() => {
    if (open && booking) {
      setSelectedDate(booking.date || null);
      loadSlots(booking.date, booking.serviceId);
    } else if (open && !booking) {
      setSelectedDate(null);
      setAvailableSlots([]);
    }
  }, [open, booking]);

  useEffect(() => {
    if (selectedDate && formData.serviceId) {
      loadSlots(selectedDate, formData.serviceId);
    }
  }, [selectedDate, formData.serviceId, open]);

  const loadSlots = async (date: string, serviceId: string) => {
    if (!date || !serviceId) return;
    setSlotLoading(true);
    try {
      // In production, call getAvailability from the bookings service
      // For now, derive from service's availableSlots
      const service = services.find((s) => s.id === serviceId);
      if (service) {
        const workingHours = service.workingHours;
        if (workingHours && typeof workingHours !== "string") {
          setMinTime(workingHours.open);
          setMaxTime(workingHours.close);
        }
        setAvailableSlots(service.availableSlots ?? []);
      } else {
        setAvailableSlots([]);
      }
    } finally {
      setSlotLoading(false);
    }
  };

  const validate = (): boolean => {
    const newErrors: FormErrors = {};
    if (!formData.contactId) newErrors.contactId = "Customer is required";
    if (!formData.serviceId) newErrors.serviceId = "Service is required";
    if (!formData.date) newErrors.date = "Date is required";
    if (!formData.time) newErrors.time = "Time slot is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    await onSave({ ...formData });
  };

  const handleContactSelect = (contact: any) => {
    setFormData({ ...formData, contactId: contact.id });
  };

  return (
    <div className="fixed inset-0 z-[500] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm" onClick={() => onOpenChange(false)}>
      <div
        className="bg-surface rounded-xl shadow-xl w-full max-w-2xl p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-text">
            {isEdit ? "Edit Booking" : "Create Booking"}
          </h3>
          <Button variant="ghost" size="sm" onClick={() => onOpenChange(false)}>
            <X className="w-4 h-4" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Customer */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-text-muted">Customer</label>
              <div className="relative">
                <Select
                  defaultValue={formData.contactId}
                  onValueChange={(val) => {
                    const contact = contacts.find((c) => c.id === val);
                    if (contact) handleContactSelect(contact);
                    else setFormData({ ...formData, contactId: val });
                  }}
                >
                  <Select.Placeholder>Select customer</Select.Placeholder>
                  {contacts.map((c) => (
                    <Select.Item key={c.id} value={c.id}>
                      <div className="flex items-center gap-2">
                        <AvatarFallback src="" alt={c.name} className="w-6 h-6" />
                        <div>
                          <div className="text-xs font-medium text-text">{c.name}</div>
                          <div className="text-[10px] text-text-muted">{c.phone}</div>
                        </div>
                      </div>
                    </Select.Item>
                  ))}
                </Select>
                {errors.contactId && (
                  <p className="text-xs text-danger mt-1">{errors.contactId}</p>
                )}
              </div>
            </div>

            {/* Service */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-text-muted">Service</label>
              <Select
                defaultValue={formData.serviceId}
                onValueChange={(val) => setFormData({ ...formData, serviceId: val, time: "" })}
              >
                <Select.Placeholder>Select service</Select.Placeholder>
                {services.map((s) => (
                  <Select.Item key={s.id} value={s.id}>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-medium">
                        {s.name.charAt(0)}
                      </div>
                      <div>
                        <div className="text-xs font-medium text-text">{s.name}</div>
                        <div className="text-[10px] text-text-muted">{s.duration} min</div>
                      </div>
                    </div>
                  </Select.Item>
                ))}
              </Select>
              {errors.serviceId && (
                <p className="text-xs text-danger mt-1">{errors.serviceId}</p>
              )}
            </div>

            {/* Date */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-text-muted">Date</label>
              <Input
                type="date"
                value={formData.date}
                onChange={(e) => {
                  setFormData({ ...formData, date: e.target.value, time: "" });
                  setSelectedDate(e.target.value);
                }}
                min={new Date().toISOString().split("T")[0]}
                className={cn(errors.date ? "border-danger" : "")}
              />
              {errors.date && (
                <p className="text-xs text-danger mt-1">{errors.date}</p>
              )}
            </div>

            {/* Time */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-text-muted">Time Slot</label>
              <Select
                defaultValue={formData.time}
                onValueChange={(val) => setFormData({ ...formData, time: val })}
                disabled={slotLoading || availableSlots.length === 0}
              >
                <Select.Placeholder>Select time</Select.Placeholder>
                {availableSlots.map((slot) => (
                  <Select.Item key={slot} value={slot}>
                    {slot}
                  </Select.Item>
                ))}
                {slotLoading && (
                  <Select.Item value="loading" disabled>
                    Loading slots...
                  </Select.Item>
                )}
                {availableSlots.length === 0 && !slotLoading && formData.date && formData.serviceId && (
                  <Select.Item value="none" disabled>
                    No available slots for this date
                  </Select.Item>
                )}
              </Select>
              {errors.time && (
                <p className="text-xs text-danger mt-1">{errors.time}</p>
              )}
              {slotLoading && (
                <p className="text-xs text-text-muted">Checking availability...</p>
              )}
              {availableSlots.length === 0 && !slotLoading && formData.date && formData.serviceId && (
                <p className="text-xs text-warning">No available time slots for this date</p>
              )}
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <label className="text-xs font-medium text-text-muted">Notes</label>
            <Textarea
              placeholder="Add booking notes..."
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="h-24"
            />
          </div>

          <div className="flex justify-end gap-2 pt-6">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading || slotLoading}
              className="px-6"
            >
              {loading || slotLoading ? "Processing..." : isEdit ? "Save Changes" : "Confirm Booking"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

function AvatarFallback(props: { src?: string; alt?: string; className?: string }) {
  return (
    <div className={cn("w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-bold", props.className)}>
      {props.alt?.charAt(0)}
    </div>
  );
}
