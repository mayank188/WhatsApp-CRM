export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}

export interface Business {
  id: string;
  name: string;
  email?: string;
  phone?: string;
}

export interface Contact {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  stage?: string;
  source?: string;
  tags?: string[];
  createdAt?: string;
  lastInteraction?: string;
  contactName?: string;
  contactPhone?: string;
  followUpDate?: string | null;
  customFields?: Record<string, any>;
  avatar?: string;
  notes?: string;
  assignedTo?: string;
}

export interface Conversation {
  id: string;
  contactId: string;
  contactName: string;
  contactAvatar?: string;
  isOnline?: boolean;
  unreadCount?: number;
  phone?: string;
  lastMessage?: string;
  lastMessageTime?: string;
  timestamp?: string;
  unread?: boolean;
  status?: string;
  assignedTo?: string;
  leadStage?: string;
  tags?: string[];
  notes?: string;
  contactPhone?: string;
}

export interface Message {
  id: string;
  conversationId: string;
  text: string;
  sender: "user" | "contact" | "bot" | "outgoing";
  timestamp?: string;
  status?: "queued" | "sent" | "delivered" | "read" | "failed";
  type?: string;
  attachments?: Array<{ id: string; url: string; fileName?: string; contentType: string; sizeBytes: number }>;
}

export interface Booking {
  id: string;
  contact: string;
  contactId?: string;
  contactName?: string;
  contactPhone?: string;
  service: string;
  date: string;
  time: string;
  status: "upcoming" | "completed" | "cancelled" | "pending";
  notes?: string;
  serviceId?: string;
}

export interface Service {
  id: string;
  name: string;
  duration?: number;
  price?: number;
  workingHours?: string | { open: string; close: string };
  availableSlots?: string[];
}

export interface Template {
  id: string;
  name: string;
  category?: string;
  language?: string;
  status?: "approved" | "pending" | "rejected";
  header?: string;
  body?: string;
  footer?: string;
  buttons?: string[];
  lastUpdated?: string;
}

export interface Broadcast {
  id: string;
  name: string;
  description?: string;
  status?: "draft" | "scheduled" | "sent" | "completed";
  templateId?: string;
  templateName?: string;
  audience?: string;
  audienceFilter?: { stages?: string[]; tags?: string[]; excludeOptedOut?: boolean };
  scheduledDate?: string | null;
  createdDate?: string;
  sent?: number;
  delivered?: number;
  read?: number;
  failed?: number;
  replied?: number;
}

export interface LeadStage {
  id: string;
  name: string;
  color?: string;
  order?: number;
}

export interface CustomField {
  id: string;
  name: string;
  type: "text" | "number" | "date" | "dropdown" | "checkbox" | string;
  required?: boolean;
  value?: string;
}

export interface WhatsAppConnection {
  id?: string;
  status: "connected" | "disconnected" | "error";
  phoneNumber?: string;
  businessName?: string;
}

export interface DashboardStats {
  newLeads: number;
  totalLeads: number;
  upcomingBookings: number;
  messagesSent: number;
}

export interface BrandingSettings {
  primaryColor: string;
  secondaryColor: string;
  logoUrl?: string;
}
