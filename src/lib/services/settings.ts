/**
 * Settings API Service Layer
 *
 * CURRENT STATUS: Backend API is not yet connected. All functions below
 * use isolated mock data for development.
 *
 * Endpoints (documented in INTEGRATION_REPORT.md):
 *   GET/PATCH /api/settings/business
 *   GET/PATCH /api/settings/branding
 *   GET/PATCH /api/settings/business-hours
 *   GET/PATCH /api/settings/pipeline-stages
 *   GET/PATCH /api/settings/custom-fields
 *   GET /api/settings/whatsapp-connection, POST .../test, POST .../disconnect
 *   GET/PATCH /api/settings/profile
 *   POST /api/settings/change-password
 */

const MOCK_DELAY = 400;

/* ------------------------------------------------------------------ */
/*  Types                                                             */
/* ------------------------------------------------------------------ */

export interface BusinessSettings {
  name: string;
  email: string;
  phone: string;
  address: string;
  description: string;
  timezone?: string;
}

export interface BrandingSettings {
  primaryColor: string;
  secondaryColor: string;
  logoUrl?: string;
}

export interface BusinessHoursSettings {
  [day: string]: { open: string; close: string; closed: boolean };
}

export interface ProfileUpdate {
  name: string;
  email: string;
  avatar?: string;
}

export interface ChangePasswordData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

import type { CustomField } from "@/types";
import { readMockData, writeMockData } from "./mock-store";

export type CustomFieldType = "text" | "number" | "date" | "dropdown" | "checkbox";


/* ------------------------------------------------------------------ */
/*  Validation helpers                                                */
/* ------------------------------------------------------------------ */

export function validateRequired(value: string, fieldName: string): string | undefined {
  if (!value || value.trim().length === 0) return `${fieldName} is required`;
  return undefined;
}

export function validateEmail(email: string): string | undefined {
  if (!email) return undefined;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Please enter a valid email address";
  return undefined;
}

export function validatePassword(password: string): string | undefined {
  if (password.length < 8) return "Password must be at least 8 characters";
  return undefined;
}

/* ------------------------------------------------------------------ */
/*  Business settings                                                 */
/* ------------------------------------------------------------------ */

export async function getBusinessSettings(): Promise<BusinessSettings> {
  await new Promise((r) => setTimeout(r, MOCK_DELAY));
  return readMockData("settings_business", { name: "Nexvora", email: "admin@nexvora.com", phone: "+1 (555) 000-0000", address: "", description: "" });
}

export async function updateBusinessSettings(data: BusinessSettings): Promise<BusinessSettings> {
  await new Promise((r) => setTimeout(r, MOCK_DELAY));
  writeMockData("settings_business", data);
  return data;
}

/* ------------------------------------------------------------------ */
/*  Branding                                                          */
/* ------------------------------------------------------------------ */

export async function getBrandingSettings(): Promise<BrandingSettings> {
  await new Promise((r) => setTimeout(r, MOCK_DELAY));
  return readMockData("settings_branding", { primaryColor: "#059669", secondaryColor: "#1f2937", logoUrl: undefined });
}

export async function updateBrandingSettings(data: BrandingSettings): Promise<BrandingSettings> {
  await new Promise((r) => setTimeout(r, MOCK_DELAY));
  writeMockData("settings_branding", data);
  return data;
}

/* ------------------------------------------------------------------ */
/*  Business hours                                                    */
/* ------------------------------------------------------------------ */

const DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];

export async function getBusinessHours(): Promise<BusinessHoursSettings> {
  await new Promise((r) => setTimeout(r, MOCK_DELAY));
  const result: BusinessHoursSettings = {};
  DAYS.forEach((d) => {
    result[d] = { open: "09:00", close: "17:00", closed: d === "sunday" };
  });
  return readMockData("settings_hours", result);
}

export async function updateBusinessHours(data: BusinessHoursSettings): Promise<BusinessHoursSettings> {
  await new Promise((r) => setTimeout(r, MOCK_DELAY));
  writeMockData("settings_hours", data);
  return data;
}

/* ------------------------------------------------------------------ */
/*  Pipeline stages                                                   */
/* ------------------------------------------------------------------ */

export async function getPipelineStages(): Promise<Array<{ id: string; name: string; color: string; sortOrder: number }>> {
  await new Promise((r) => setTimeout(r, MOCK_DELAY));
  return readMockData("settings_pipeline_stages", [
    { id: "1", name: "New", color: "#059669", sortOrder: 0 },
    { id: "2", name: "Warm", color: "#3B82F6", sortOrder: 1 },
    { id: "3", name: "Hot", color: "#F59E0B", sortOrder: 2 },
    { id: "4", name: "Converted", color: "#10B981", sortOrder: 3 },
    { id: "5", name: "Lost", color: "#EF4444", sortOrder: 4 },
  ]);
}

export async function updatePipelineStages(
  stages: Array<{ id: string; name: string; color: string; sortOrder: number }>
): Promise<Array<{ id: string; name: string; color: string; sortOrder: number }>> {
  await new Promise((r) => setTimeout(r, MOCK_DELAY));
  writeMockData("settings_pipeline_stages", stages);
  return stages;
}

/* ------------------------------------------------------------------ */
/*  Custom fields                                                     */
/* ------------------------------------------------------------------ */

export async function getCustomFields(): Promise<CustomField[]> {
  await new Promise((r) => setTimeout(r, MOCK_DELAY));
  return readMockData("settings_custom_fields", [{ id: "1", name: "Company", type: "text", required: false }]);
}

export async function updateCustomFields(fields: CustomField[]): Promise<CustomField[]> {
  await new Promise((r) => setTimeout(r, MOCK_DELAY));
  writeMockData("settings_custom_fields", fields);
  return fields;
}

/* ------------------------------------------------------------------ */
/*  WhatsApp connection                                               */
/* ------------------------------------------------------------------ */

export async function getWhatsAppConnection(): Promise<WhatsAppConnectionShape> {
  await new Promise((r) => setTimeout(r, MOCK_DELAY));
  return readMockData<WhatsAppConnectionShape>("settings_whatsapp", { id: "", status: "disconnected", businessName: undefined, phoneNumber: undefined });
}

export async function testWhatsAppConnection(): Promise<{ success: boolean; message: string }> {
  await new Promise((r) => setTimeout(r, MOCK_DELAY));
  return { success: false, message: "WhatsApp is not connected. Add valid Meta WhatsApp Cloud API credentials on the server before testing." };
}

export async function disconnectWhatsApp(): Promise<void> {
  await new Promise((r) => setTimeout(r, MOCK_DELAY));
  writeMockData("settings_whatsapp", { id: "", status: "disconnected" });
}

interface WhatsAppConnectionShape {
  id: string;
  status: "connected" | "disconnected" | "error";
  businessName?: string;
  phoneNumber?: string;
}

/* ------------------------------------------------------------------ */
/*  Profile                                                           */
/* ------------------------------------------------------------------ */

export async function getProfile(): Promise<ProfileUpdate> {
  await new Promise((r) => setTimeout(r, MOCK_DELAY));
  return readMockData("settings_profile", { name: "Sarah Chen", email: "sarah@nexvora.com", avatar: undefined });
}

export async function updateProfile(data: ProfileUpdate): Promise<ProfileUpdate> {
  await new Promise((r) => setTimeout(r, MOCK_DELAY));
  writeMockData("settings_profile", data);
  return data;
}

export async function changePassword(data: ChangePasswordData): Promise<void> {
  await new Promise((r) => setTimeout(r, MOCK_DELAY));
  if (data.newPassword !== data.confirmPassword) throw new Error("Passwords do not match");
}
