/**
 * Bookings API Service Layer
 *
 * CURRENT STATUS: Backend API is not yet connected. All functions below
 * use isolated mock data from src/data/mockData.ts for development.
 *
 * When the backend is ready, replace the mock implementations with real
 * HTTP calls to the following endpoints:
 *
 *   GET    /api/bookings              - List bookings (with filters, pagination)
 *   GET    /api/bookings/:id          - Get a single booking
 *   POST   /api/bookings              - Create a booking
 *   PATCH  /api/bookings/:id          - Update a booking
 *   DELETE /api/bookings/:id          - Cancel a booking
 *   PATCH  /api/bookings/:id/reschedule - Reschedule a booking
 *   PATCH  /api/bookings/:id/complete   - Mark a booking as completed
 *   GET    /api/bookings/availability   - Get available time slots for a date/service
 *   GET    /api/services                - List available services
 *
 * Do NOT invent additional endpoints. Do NOT use fake production data.
 * Do NOT create fake availability — only display slots confirmed by backend.
 */

import type { Booking, Service } from "@/types";
import { readMockData, writeMockData } from "./mock-store";

const MOCK_DELAY = 600;

/* ------------------------------------------------------------------ */
/*  Types                                                             */
/* ------------------------------------------------------------------ */

export interface BookingFilters {
  status?: "upcoming" | "completed" | "cancelled" | "pending" | null;
  service?: string | null;
  search?: string | null;
  dateFrom?: string | null;
  dateTo?: string | null;
}

export interface BookingSort {
  field: "date" | "time" | "contactName" | "status" | "service";
  direction: "asc" | "desc";
}

export interface BookingListParams {
  page?: number;
  pageSize?: number;
  filters?: BookingFilters;
  sort?: BookingSort;
}

export interface BookingListResponse {
  bookings: Booking[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface CreateBookingInput {
  contactId: string;
  serviceId: string;
  date: string;
  time: string;
  notes?: string;
}

export interface UpdateBookingInput {
  contactId?: string;
  serviceId?: string;
  date?: string;
  time?: string;
  status?: Booking["status"];
  notes?: string;
}

export interface AvailabilitySlot {
  time: string;
  available: boolean;
  bookedBy?: string;
}

export interface AvailabilityResponse {
  date: string;
  serviceId: string;
  slots: AvailabilitySlot[];
}

/* ------------------------------------------------------------------ */
/*  Mock data store (development only)                                */
/* ------------------------------------------------------------------ */

let mockBookings: Booking[] = [];
let mockServices: Service[] = [];
let mockBookingsLoaded = false;

function initMockData() {
  if (mockBookingsLoaded) return;
  const { bookings, services } = require("@/data/mockData");
  mockBookings = readMockData("bookings", [...bookings]);
  mockServices = readMockData("services", [...services]);
  mockBookingsLoaded = true;
}

/* ------------------------------------------------------------------ */
/*  API Functions                                                     */
/* ------------------------------------------------------------------ */

export async function getBookings(
  params: BookingListParams = {}
): Promise<BookingListResponse> {
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY));

  const { page = 1, pageSize = 20, filters, sort } = params;
  let filtered = [...mockBookings];

  if (filters?.status) {
    filtered = filtered.filter((b) => b.status === filters.status);
  }
  if (filters?.service) {
    filtered = filtered.filter((b) => b.service === filters.service);
  }
  if (filters?.search) {
    const q = filters.search.toLowerCase();
    filtered = filtered.filter(
      (b) =>
        (b.contactName || b.contact).toLowerCase().includes(q) ||
        (b.contactPhone || "").toLowerCase().includes(q) ||
        b.service.toLowerCase().includes(q)
    );
  }
  if (filters?.dateFrom) {
    filtered = filtered.filter((b) => b.date >= filters.dateFrom!);
  }
  if (filters?.dateTo) {
    filtered = filtered.filter((b) => b.date <= filters.dateTo!);
  }

  if (sort) {
    filtered.sort((a, b) => {
      let aVal: any = (a as Record<string, any>)[sort.field];
      let bVal: any = (b as Record<string, any>)[sort.field];
      if (typeof aVal === "string") aVal = aVal.toLowerCase();
      if (typeof bVal === "string") bVal = bVal.toLowerCase();
      if (aVal < bVal) return sort.direction === "asc" ? -1 : 1;
      if (aVal > bVal) return sort.direction === "asc" ? 1 : -1;
      return 0;
    });
  }

  const total = filtered.length;
  const totalPages = Math.ceil(total / pageSize);
  const start = (page - 1) * pageSize;
  const paginated = filtered.slice(start, start + pageSize);

  return {
    bookings: paginated,
    total,
    page,
    pageSize,
    totalPages,
  };
}

export async function getBooking(id: string): Promise<Booking | null> {
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY / 2));
  return mockBookings.find((b) => b.id === id) || null;
}

export async function createBooking(
  input: CreateBookingInput
): Promise<Booking> {
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY));

  const service = mockServices.find((s) => s.id === input.serviceId);
  if (!service) throw new Error("Service not found");

  // Check availability — do not create fake bookings for unavailable slots
  const availability = await getAvailability(input.date, input.serviceId);
  const slot = availability.slots.find((s) => s.time === input.time);
  if (!slot || !slot.available) {
    throw new Error("Selected time slot is not available");
  }

  const newBooking: Booking = {
    id: `booking-${Date.now()}`,
    contact: "Customer",
    contactId: input.contactId,
    contactName: "", // Will be resolved by backend
    contactPhone: "", // Will be resolved by backend
    service: service.name,
    date: input.date,
    time: input.time,
    status: "upcoming",
    notes: input.notes || "",
  };

  mockBookings.push(newBooking);
  writeMockData("bookings", mockBookings);
  return newBooking;
}

export async function updateBooking(
  id: string,
  input: UpdateBookingInput
): Promise<Booking> {
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY / 2));

  const idx = mockBookings.findIndex((b) => b.id === id);
  if (idx === -1) throw new Error("Booking not found");

  const updated: Booking = { ...mockBookings[idx], ...input };
  mockBookings[idx] = updated;
  writeMockData("bookings", mockBookings);
  return updated;
}

export async function cancelBooking(id: string): Promise<void> {
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY / 2));
  const booking = mockBookings.find((b) => b.id === id);
  if (booking) { booking.status = "cancelled"; writeMockData("bookings", mockBookings); }
}

export async function rescheduleBooking(
  id: string,
  date: string,
  time: string
): Promise<void> {
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY / 2));

  const booking = mockBookings.find((b) => b.id === id);
  if (!booking) throw new Error("Booking not found");

  // Verify slot availability for the new time
  const service = mockServices.find((s) => s.name === booking.service);
  if (!service) throw new Error("Service not found");

  const availability = await getAvailability(date, service.id);
  const slot = availability.slots.find((s) => s.time === time);
  if (!slot || !slot.available) {
    throw new Error("Selected time slot is not available");
  }

  booking.date = date;
  booking.time = time;
  booking.status = "upcoming";
  writeMockData("bookings", mockBookings);
}

export async function completeBooking(id: string): Promise<void> {
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY / 2));
  const booking = mockBookings.find((b) => b.id === id);
  if (booking) { booking.status = "completed"; writeMockData("bookings", mockBookings); }
}

export async function getAvailability(
  date: string,
  serviceId: string
): Promise<AvailabilityResponse> {
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY / 2));

  const service = mockServices.find((s) => s.id === serviceId);
  if (!service) throw new Error("Service not found");

  // Generate slots from service's availableSlots
  const existingBookings = mockBookings.filter(
    (b) => b.date === date && b.service === service.name && b.status !== "cancelled"
  );
  const bookedTimes = new Set(existingBookings.map((b) => b.time));

  const slots: AvailabilitySlot[] = (service.availableSlots || []).map((time) => ({
    time,
    available: !bookedTimes.has(time),
    bookedBy: bookedTimes.has(time) ? "Booked" : undefined,
  }));

  return {
    date,
    serviceId,
    slots,
  };
}

export async function getServices(): Promise<Service[]> {
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY / 2));
  return [...mockServices];
}

export async function getBookingStats(): Promise<{
  total: number;
  upcoming: number;
  completed: number;
  cancelled: number;
  pending: number;
}> {
  initMockData();
  await new Promise((r) => setTimeout(r, MOCK_DELAY / 2));
  return {
    total: mockBookings.length,
    upcoming: mockBookings.filter((b) => b.status === "upcoming").length,
    completed: mockBookings.filter((b) => b.status === "completed").length,
    cancelled: mockBookings.filter((b) => b.status === "cancelled").length,
    pending: 0, // Only show if backend supports it
  };
}
