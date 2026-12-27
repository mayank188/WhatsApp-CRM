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
}

export interface Conversation {
  id: string;
  contactId: string;
  contactName: string;
  lastMessage?: string;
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
  status?: "sent" | "delivered" | "read" | "failed";
}

export interface Booking {
  id: string;
  contact: string;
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
  workingHours?: string;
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
  buttons?: string[];
  lastUpdated?: string;
}

export interface Broadcast {
  id: string;
  name: string;
  status?: "draft" | "scheduled" | "sent" | "completed";
  templateId?: string;
  templateName?: string;
  audience?: string;
  scheduledDate?: string;
  createdDate?: string;
  sent?: number;
  delivered?: number;
  read?: number;
  failed?: number;
}

export interface LeadStage {
  id: string;
  name: string;
  color?: string;
  order?: number;
}

export interface CustomField {
  required?: boolean;
  id: string;
  name: string;
  type: string;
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
