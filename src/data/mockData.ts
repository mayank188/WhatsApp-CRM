import type { DashboardStats, Conversation, Booking, Contact } from "@/types";

export const currentUser = { id: "1", name: "Sarah Chen", email: "sarah@nexvora.com" };
export const currentBusiness = { id: "1", name: "Nexvora" };

export const dashboardStats: DashboardStats = {
  newLeads: 42,
  totalLeads: 128,
  upcomingBookings: 7,
  messagesSent: 312,
};

export const chartData: Array<{ name: string; leads: number }> = [
  { name: "Mon", leads: 5 },
  { name: "Tue", leads: 8 },
  { name: "Wed", leads: 6 },
  { name: "Thu", leads: 12 },
  { name: "Fri", leads: 9 },
  { name: "Sat", leads: 4 },
  { name: "Sun", leads: 7 },
];

export const leadDistribution: Array<{ name: string; value: number; color: string }> = [
  { name: "New", value: 24, color: "#059669" },
  { name: "Qualified", value: 32, color: "#3B82F6" },
  { name: "Proposal", value: 18, color: "#F59E0B" },
  { name: "Negotiation", value: 12, color: "#8B5CF6" },
  { name: "Won", value: 42, color: "#10B981" },
];

export const messageActivity: Array<{ name: string; sent: number; received: number }> = [
  { name: "Mon", sent: 45, received: 38 },
  { name: "Tue", sent: 52, received: 41 },
  { name: "Wed", sent: 38, received: 45 },
  { name: "Thu", sent: 60, received: 52 },
  { name: "Fri", sent: 48, received: 40 },
  { name: "Sat", sent: 25, received: 20 },
  { name: "Sun", sent: 30, received: 28 },
];

export interface FollowUp {
  id: string;
  contactName: string;
  time: string;
  stage: string;
}

export const followUps: FollowUp[] = [
  { id: "1", contactName: "John Smith", time: "2:00 PM", stage: "Qualified" },
  { id: "2", contactName: "Sarah Jones", time: "3:30 PM", stage: "Proposal" },
];

export const upcomingBookings: Booking[] = [
  { id: "1", contact: "John Smith", service: "Consultation", date: "Dec 28", time: "10:00 AM", status: "upcoming" },
  { id: "2", contact: "Sarah Jones", service: "Demo", date: "Dec 29", time: "2:00 PM", status: "upcoming" },
];

export const recentConversations: Array<{ id: string; contactName: string; lastMessage: string; timestamp: string; unread: boolean }> = [
  { id: "1", contactName: "John Smith", lastMessage: "Thanks for the info!", timestamp: "2m ago", unread: true },
  { id: "2", contactName: "Sarah Jones", lastMessage: "When can we schedule?", timestamp: "1h ago", unread: false },
];

export const conversations: Conversation[] = [];
export const messages: any[] = [];
export const contacts: Contact[] = [];
