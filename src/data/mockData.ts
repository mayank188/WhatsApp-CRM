import type {
  DashboardStats,
  Conversation,
  Message,
  Booking,
  Contact,
  Template,
  Broadcast,
  Service,
  LeadStage,
} from "@/types";

/* ========================================================================
   Nexvora CRM — Development Demo Data
   ------------------------------------------------------------------------
   Single source of truth for demo/demo-mode data. Every service layer in
   src/lib/services/* loads from this file via initMockData() and caches it
   in a module-level variable, so this file is read once per service and is
   naturally idempotent: restarting the dev server does not duplicate records.

   All names, emails and phone numbers are fictional (example.com domain,
   555 exchange numbers). No real personal data is used.
   ======================================================================== */

export const currentUser = { id: "1", name: "Sarah Chen", email: "sarah@nexvora.com" };
export const currentBusiness = { id: "1", name: "Nexvora" };

/* ------------------------------------------------------------------ */
/*  Lead Stages                                                       */
/* ------------------------------------------------------------------ */

export const leadStages: LeadStage[] = [
  { id: "1", name: "New", color: "#64748B", order: 0 },
  { id: "2", name: "Warm", color: "#f59e0b", order: 1 },
  { id: "3", name: "Hot", color: "#ef4444", order: 2 },
  { id: "4", name: "Converted", color: "#059669", order: 3 },
  { id: "5", name: "Lost", color: "#9ca3af", order: 4 },
];

/* ------------------------------------------------------------------ */
/*  Contacts (15 demo records)                                        */
/*  Company is stored in customFields.company (Contact type has no     */
/*  top-level company field).                                         */
/* ------------------------------------------------------------------ */

export const contacts: Contact[] = [
  {
    id: "contact-1",
    name: "Aarav Sharma",
    email: "aarav.sharma@example.com",
    phone: "+1 (555) 0101",
    stage: "new",
    source: "Website",
    tags: ["New Lead", "Tech"],
    notes: "Interested in WhatsApp automation for customer support.",
    createdAt: "2026-12-15T09:30:00Z",
    lastInteraction: "2026-12-20T14:15:00Z",
    followUpDate: "2026-12-30",
    assignedTo: "1",
    customFields: { company: "TechFlow Solutions", companySize: "20-50" },
  },
  {
    id: "contact-2",
    name: "Priya Verma",
    email: "priya.verma@example.com",
    phone: "+1 (555) 0102",
    stage: "warm",
    source: "Facebook Ad",
    tags: ["VIP", "Food & Beverage"],
    notes: "Requested a demo of the booking module. Follow up next week.",
    createdAt: "2026-12-10T11:00:00Z",
    lastInteraction: "2026-12-22T16:45:00Z",
    followUpDate: "2026-12-29",
    assignedTo: "1",
    customFields: { company: "GreenLeaf Cafe", location: "Downtown" },
  },
  {
    id: "contact-3",
    name: "Rahul Mehta",
    email: "rahul.mehta@example.com",
    phone: "+1 (555) 0103",
    stage: "hot",
    source: "Referral",
    tags: ["Hot Lead", "Consulting"],
    notes: "Ready for proposal. Decision maker is the CTO.",
    createdAt: "2026-12-08T08:45:00Z",
    lastInteraction: "2026-12-24T10:00:00Z",
    followUpDate: "2026-12-28",
    assignedTo: "1",
    customFields: { company: "Apex Consulting", decisionMaker: "CTO" },
  },
  {
    id: "contact-4",
    name: "Ananya Gupta",
    email: "ananya.gupta@example.com",
    phone: "+1 (555) 0104",
    stage: "new",
    source: "Instagram",
    tags: ["New Lead", "Retail"],
    notes: "Saw our Instagram ad. Asking about pricing for multi-location.",
    createdAt: "2026-12-14T13:20:00Z",
    lastInteraction: "2026-12-18T09:10:00Z",
    followUpDate: "2027-01-05",
    assignedTo: "1",
    customFields: { company: "Bloom Retail", locations: "3" },
  },
  {
    id: "contact-5",
    name: "Rohan Malhotra",
    email: "rohan.malhotra@example.com",
    phone: "+1 (555) 0105",
    stage: "warm",
    source: "Google Search",
    tags: ["Logistics", "Warm"],
    notes: "Looking for route optimization via WhatsApp notifications.",
    createdAt: "2026-12-11T10:15:00Z",
    lastInteraction: "2026-12-21T13:30:00Z",
    followUpDate: "2026-12-30",
    assignedTo: "1",
    customFields: { company: "Summit Logistics", fleetSize: "15" },
  },
  {
    id: "contact-6",
    name: "Sneha Kapoor",
    email: "sneha.kapoor@example.com",
    phone: "+1 (555) 0106",
    stage: "hot",
    source: "LinkedIn",
    tags: ["Design", "Hot Lead"],
    notes: "Needs a custom branding package. High priority.",
    createdAt: "2026-12-05T14:00:00Z",
    lastInteraction: "2026-12-23T11:20:00Z",
    followUpDate: "2026-12-29",
    assignedTo: "1",
    customFields: { company: "Nova Design Studio", budget: "$10k-$15k" },
  },
  {
    id: "contact-7",
    name: "Aditya Singh",
    email: "aditya.singh@example.com",
    phone: "+1 (555) 0107",
    stage: "converted",
    source: "Website",
    tags: ["Converted", "Finance"],
    notes: "Signed up for the annual plan. Onboarding scheduled.",
    createdAt: "2026-11-20T09:00:00Z",
    lastInteraction: "2026-12-10T15:00:00Z",
    followUpDate: null,
    assignedTo: "1",
    customFields: { company: "Zenith Finance", plan: "annual" },
  },
  {
    id: "contact-8",
    name: "Neha Agarwal",
    email: "neha.agarwal@example.com",
    phone: "+1 (555) 0108",
    stage: "warm",
    source: "Referral",
    tags: ["Healthcare", "Warm"],
    notes: "Clinic interested in patient appointment reminders.",
    createdAt: "2026-12-09T12:30:00Z",
    lastInteraction: "2026-12-19T10:45:00Z",
    followUpDate: "2027-01-02",
    assignedTo: "1",
    customFields: { company: "Coral Health", patients: "200+" },
  },
  {
    id: "contact-9",
    name: "Karan Khanna",
    email: "karan.khanna@example.com",
    phone: "+1 (555) 0109",
    stage: "lost",
    source: "Instagram",
    tags: ["Lost", "Design"],
    notes: "Chose a competitor. Keep in touch for future opportunities.",
    createdAt: "2026-11-10T16:00:00Z",
    lastInteraction: "2026-11-25T14:30:00Z",
    followUpDate: "2027-02-01",
    assignedTo: "1",
    customFields: { company: "Pixel Works", reason: "Chose competitor" },
  },
  {
    id: "contact-10",
    name: "Ishita Jain",
    email: "ishita.jain@example.com",
    phone: "+1 (555) 0110",
    stage: "new",
    source: "Facebook Ad",
    tags: ["Travel", "New Lead"],
    notes: "Wants automated booking confirmations for tour packages.",
    createdAt: "2026-12-16T10:00:00Z",
    lastInteraction: "2026-12-20T08:30:00Z",
    followUpDate: "2027-01-06",
    assignedTo: "1",
    customFields: { company: "Bluebird Travel", packages: "12" },
  },
  {
    id: "contact-11",
    name: "Arjun Patel",
    email: "arjun.patel@example.com",
    phone: "+1 (555) 0111",
    stage: "hot",
    source: "Google Search",
    tags: ["Construction", "Hot Lead"],
    notes: "Needs site-team communication via WhatsApp groups.",
    createdAt: "2026-12-04T09:30:00Z",
    lastInteraction: "2026-12-22T12:00:00Z",
    followUpDate: "2026-12-28",
    assignedTo: "1",
    customFields: { company: "Oak & Stone", sites: "4" },
  },
  {
    id: "contact-12",
    name: "Simran Kaur",
    email: "simran.kaur@example.com",
    phone: "+1 (555) 0112",
    stage: "converted",
    source: "LinkedIn",
    tags: ["Logistics", "Converted"],
    notes: "Live delivery tracking implemented. Happy customer.",
    createdAt: "2026-11-15T11:00:00Z",
    lastInteraction: "2026-12-05T16:20:00Z",
    followUpDate: null,
    assignedTo: "1",
    customFields: { company: "Swift Courier", deliveriesPerDay: "50+" },
  },
  {
    id: "contact-13",
    name: "Vikram Joshi",
    email: "vikram.joshi@example.com",
    phone: "+1 (555) 0113",
    stage: "warm",
    source: "Website",
    tags: ["Education", "Warm"],
    notes: "Interested in sending fee reminders to parents.",
    createdAt: "2026-12-12T14:45:00Z",
    lastInteraction: "2026-12-17T11:15:00Z",
    followUpDate: "2027-01-03",
    assignedTo: "1",
    customFields: { company: "Bright Future Edu", students: "150+" },
  },
  {
    id: "contact-14",
    name: "Kavya Reddy",
    email: "kavya.reddy@example.com",
    phone: "+1 (555) 0114",
    stage: "hot",
    source: "Referral",
    tags: ["Events", "Hot Lead"],
    notes: "Planning a large corporate event. Needs broadcast capability.",
    createdAt: "2026-12-02T10:15:00Z",
    lastInteraction: "2026-12-23T09:50:00Z",
    followUpDate: "2026-12-29",
    assignedTo: "1",
    customFields: { company: "Zenith Events", expectedAttendees: "500" },
  },
  {
    id: "contact-15",
    name: "Devansh Mishra",
    email: "devansh.mishra@example.com",
    phone: "+1 (555) 0115",
    stage: "new",
    source: "Google Search",
    tags: ["Media", "New Lead"],
    notes: "Looking for WhatsApp newsletter distribution.",
    createdAt: "2026-12-17T08:00:00Z",
    lastInteraction: "2026-12-19T14:40:00Z",
    followUpDate: "2027-01-07",
    assignedTo: "1",
    customFields: { company: "Prism Media", subscribers: "10k+" },
  },
];

/* ------------------------------------------------------------------ */
/*  Services (for bookings)                                           */
/* ------------------------------------------------------------------ */

export const services: Service[] = [
  {
    id: "service-1",
    name: "Consultation",
    duration: 30,
    price: 0,
    workingHours: { open: "09:00", close: "17:00" },
    availableSlots: ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00", "12:30", "13:00", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30"],
  },
  {
    id: "service-2",
    name: "Demo",
    duration: 45,
    price: 0,
    workingHours: { open: "09:00", close: "17:00" },
    availableSlots: ["09:00", "09:45", "10:30", "11:15", "12:00", "12:45", "13:30", "14:15", "15:00", "15:45", "16:00"],
  },
  {
    id: "service-3",
    name: "Installation",
    duration: 60,
    price: 0,
    workingHours: { open: "09:00", close: "17:00" },
    availableSlots: ["09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00"],
  },
  {
    id: "service-4",
    name: "Support Session",
    duration: 30,
    price: 0,
    workingHours: { open: "09:00", close: "17:00" },
    availableSlots: ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00", "12:30", "13:00", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30"],
  },
];

/* ------------------------------------------------------------------ */
/*  Bookings (6 demo records)                                         */
/* ------------------------------------------------------------------ */

export const bookings: Booking[] = [
  {
    id: "booking-1",
    contact: "Priya Verma",
    contactId: "contact-2",
    contactName: "Priya Verma",
    contactPhone: "+1 (555) 0102",
    service: "Demo",
    date: "2026-12-29",
    time: "10:00",
    status: "upcoming",
    notes: "Demo of WhatsApp booking module for GreenLeaf Cafe.",
    serviceId: "service-2",
  },
  {
    id: "booking-2",
    contact: "Rahul Mehta",
    contactId: "contact-3",
    contactName: "Rahul Mehta",
    contactPhone: "+1 (555) 0103",
    service: "Consultation",
    date: "2026-12-28",
    time: "14:00",
    status: "upcoming",
    notes: "Proposal discussion with Apex Consulting CTO.",
    serviceId: "service-1",
  },
  {
    id: "booking-3",
    contact: "Sneha Kapoor",
    contactId: "contact-6",
    contactName: "Sneha Kapoor",
    contactPhone: "+1 (555) 0106",
    service: "Consultation",
    date: "2026-12-26",
    time: "11:30",
    status: "completed",
    notes: "Custom branding package discussion completed.",
    serviceId: "service-1",
  },
  {
    id: "booking-4",
    contact: "Arjun Patel",
    contactId: "contact-11",
    contactName: "Arjun Patel",
    contactPhone: "+1 (555) 0111",
    service: "Installation",
    date: "2027-01-05",
    time: "09:00",
    status: "pending",
    notes: "Site team WhatsApp group setup at Oak & Stone.",
    serviceId: "service-3",
  },
  {
    id: "booking-5",
    contact: "Aditya Singh",
    contactId: "contact-7",
    contactName: "Aditya Singh",
    contactPhone: "+1 (555) 0107",
    service: "Support Session",
    date: "2026-12-20",
    time: "15:00",
    status: "completed",
    notes: "Zenith Finance onboarding support session.",
    serviceId: "service-4",
  },
  {
    id: "booking-6",
    contact: "Karan Khanna",
    contactId: "contact-9",
    contactName: "Karan Khanna",
    contactPhone: "+1 (555) 0109",
    service: "Demo",
    date: "2026-12-18",
    time: "10:00",
    status: "cancelled",
    notes: "Demo cancelled — client chose a competitor.",
    serviceId: "service-2",
  },
];

/* ------------------------------------------------------------------ */
/*  Conversations (12 demo records)                                   */
/* ------------------------------------------------------------------ */

export const conversations: Conversation[] = [
  {
    id: "conv-1",
    contactId: "contact-1",
    contactName: "Aarav Sharma",
    contactPhone: "+1 (555) 0101",
    lastMessage: "Could you share the pricing details again?",
    lastMessageTime: "10:15 AM",
    timestamp: "2026-12-20T10:15:00Z",
    unread: true,
    unreadCount: 1,
    status: "active",
    leadStage: "new",
    assignedTo: "1",
    tags: ["New Lead", "Tech"],
    notes: "Interested in WhatsApp automation for customer support.",
  },
  {
    id: "conv-2",
    contactId: "contact-2",
    contactName: "Priya Verma",
    contactPhone: "+1 (555) 0102",
    lastMessage: "Thanks, we'll book the demo for December 29th.",
    lastMessageTime: "4:30 PM",
    timestamp: "2026-12-22T16:30:00Z",
    unread: false,
    unreadCount: 0,
    status: "active",
    leadStage: "warm",
    assignedTo: "1",
    tags: ["VIP", "Food & Beverage"],
    notes: "Requested a demo of the booking module.",
  },
  {
    id: "conv-3",
    contactId: "contact-3",
    contactName: "Rahul Mehta",
    contactPhone: "+1 (555) 0103",
    lastMessage: "The proposal looks good. Let's meet tomorrow at 2 PM.",
    lastMessageTime: "11:45 AM",
    timestamp: "2026-12-24T11:45:00Z",
    unread: true,
    unreadCount: 2,
    status: "active",
    leadStage: "hot",
    assignedTo: "1",
    tags: ["Hot Lead", "Consulting"],
    notes: "Ready for proposal. Decision maker is the CTO.",
  },
  {
    id: "conv-4",
    contactId: "contact-4",
    contactName: "Ananya Gupta",
    contactPhone: "+1 (555) 0104",
    lastMessage: "Do you offer multi-location pricing for retail?",
    lastMessageTime: "Yesterday",
    timestamp: "2026-12-18T09:10:00Z",
    unread: false,
    unreadCount: 0,
    status: "active",
    leadStage: "new",
    assignedTo: "1",
    tags: ["New Lead", "Retail"],
    notes: "Saw our Instagram ad. Asking about pricing for multi-location.",
  },
  {
    id: "conv-5",
    contactId: "contact-5",
    contactName: "Rohan Malhotra",
    contactPhone: "+1 (555) 0105",
    lastMessage: "Can WhatsApp notifications work for driver route updates?",
    lastMessageTime: "2:15 PM",
    timestamp: "2026-12-21T13:15:00Z",
    unread: false,
    unreadCount: 0,
    status: "resolved",
    leadStage: "warm",
    assignedTo: "1",
    tags: ["Logistics", "Warm"],
    notes: "Looking for route optimization via WhatsApp notifications.",
  },
  {
    id: "conv-6",
    contactId: "contact-6",
    contactName: "Sneha Kapoor",
    contactPhone: "+1 (555) 0106",
    lastMessage: "Send over the branding package options when ready.",
    lastMessageTime: "3:00 PM",
    timestamp: "2026-12-23T15:00:00Z",
    unread: false,
    unreadCount: 0,
    status: "active",
    leadStage: "hot",
    assignedTo: "1",
    tags: ["Design", "Hot Lead"],
    notes: "Needs a custom branding package. High priority.",
  },
  {
    id: "conv-7",
    contactId: "contact-7",
    contactName: "Aditya Singh",
    contactPhone: "+1 (555) 0107",
    lastMessage: "Thanks for getting us set up on the annual plan!",
    lastMessageTime: "Dec 10",
    timestamp: "2026-12-10T15:00:00Z",
    unread: false,
    unreadCount: 0,
    status: "resolved",
    leadStage: "converted",
    assignedTo: "1",
    tags: ["Converted", "Finance"],
    notes: "Signed up for the annual plan. Onboarding scheduled.",
  },
  {
    id: "conv-8",
    contactId: "contact-8",
    contactName: "Neha Agarwal",
    contactPhone: "+1 (555) 0108",
    lastMessage: "We'd like to start with patient appointment reminders.",
    lastMessageTime: "Dec 19",
    timestamp: "2026-12-19T10:45:00Z",
    unread: false,
    unreadCount: 0,
    status: "active",
    leadStage: "warm",
    assignedTo: "1",
    tags: ["Healthcare", "Warm"],
    notes: "Clinic interested in patient appointment reminders.",
  },
  {
    id: "conv-9",
    contactId: "contact-10",
    contactName: "Ishita Jain",
    contactPhone: "+1 (555) 0110",
    lastMessage: "Automated booking confirmations for tour packages please.",
    lastMessageTime: "8:30 AM",
    timestamp: "2026-12-20T08:30:00Z",
    unread: false,
    unreadCount: 0,
    status: "active",
    leadStage: "new",
    assignedTo: "1",
    tags: ["Travel", "New Lead"],
    notes: "Wants automated booking confirmations for tour packages.",
  },
  {
    id: "conv-10",
    contactId: "contact-11",
    contactName: "Arjun Patel",
    contactPhone: "+1 (555) 0111",
    lastMessage: "We need WhatsApp groups for our 4 construction sites.",
    lastMessageTime: "Dec 22",
    timestamp: "2026-12-22T12:00:00Z",
    unread: true,
    unreadCount: 1,
    status: "active",
    leadStage: "hot",
    assignedTo: "1",
    tags: ["Construction", "Hot Lead"],
    notes: "Needs site-team communication via WhatsApp groups.",
  },
  {
    id: "conv-11",
    contactId: "contact-13",
    contactName: "Vikram Joshi",
    contactPhone: "+1 (555) 0113",
    lastMessage: "Can you send fee reminders to parents automatically?",
    lastMessageTime: "Dec 17",
    timestamp: "2026-12-17T11:15:00Z",
    unread: false,
    unreadCount: 0,
    status: "active",
    leadStage: "warm",
    assignedTo: "1",
    tags: ["Education", "Warm"],
    notes: "Interested in sending fee reminders to parents.",
  },
  {
    id: "conv-12",
    contactId: "contact-14",
    contactName: "Kavya Reddy",
    contactPhone: "+1 (555) 0114",
    lastMessage: "Large corporate event — need broadcast capability for 500 guests.",
    lastMessageTime: "10:20 AM",
    timestamp: "2026-12-23T10:20:00Z",
    unread: true,
    unreadCount: 3,
    status: "active",
    leadStage: "hot",
    assignedTo: "1",
    tags: ["Events", "Hot Lead"],
    notes: "Planning a large corporate event. Needs broadcast capability.",
  },
];

/* ------------------------------------------------------------------ */
/*  Messages (~32 demo records across conversations)                  */
/* ------------------------------------------------------------------ */

export const messages: Message[] = [
  // conv-1 — Aarav Sharma (pricing inquiry)
  { id: "msg-1", conversationId: "conv-1", text: "Hi! I saw your website and wanted to learn more about WhatsApp automation.", sender: "contact", timestamp: "2026-12-20 09:45 AM", status: "read" },
  { id: "msg-2", conversationId: "conv-1", text: "Hello Aarav! Thanks for reaching out. Our WhatsApp automation helps you send automated replies, schedule messages, and manage customer conversations from one inbox.", sender: "outgoing", timestamp: "2026-12-20 09:50 AM", status: "read" },
  { id: "msg-3", conversationId: "conv-1", text: "That sounds useful. Could you share the pricing details again?", sender: "contact", timestamp: "2026-12-20 10:15 AM", status: "read" },
  { id: "msg-4", conversationId: "conv-1", text: "Of course! I've emailed our pricing guide to aarav.sharma@example.com. Let me know if you have questions.", sender: "outgoing", timestamp: "2026-12-20 10:20 AM", status: "delivered" },

  // conv-2 — Priya Verma (demo booking)
  { id: "msg-5", conversationId: "conv-2", text: "Hi Sarah, I'm interested in booking a demo of your booking module for my cafe.", sender: "contact", timestamp: "2026-12-22 3:40 PM", status: "read" },
  { id: "msg-6", conversationId: "conv-2", text: "Great, Priya! I've reserved a demo slot for you on December 29th at 10:00 AM. Does that work?", sender: "outgoing", timestamp: "2026-12-22 3:42 PM", status: "read" },
  { id: "msg-7", conversationId: "conv-2", text: "Perfect, thanks! We'll be there.", sender: "contact", timestamp: "2026-12-22 4:30 PM", status: "read" },

  // conv-3 — Rahul Mehta (proposal / hot lead)
  { id: "msg-8", conversationId: "conv-3", text: "Hi Rahul, following up on the proposal I sent over.", sender: "outgoing", timestamp: "2026-12-24 10:30 AM", status: "read" },
  { id: "msg-9", conversationId: "conv-3", text: "The proposal looks good. Let's meet tomorrow at 2 PM to finalize.", sender: "contact", timestamp: "2026-12-24 11:45 AM", status: "read" },
  { id: "msg-10", conversationId: "conv-3", text: "Confirmed — I've booked the consultation for tomorrow 2:00 PM. See you then!", sender: "outgoing", timestamp: "2026-12-24 12:00 PM", status: "sent" },

  // conv-4 — Ananya Gupta (multi-location pricing)
  { id: "msg-11", conversationId: "conv-4", text: "Hi! Saw your Instagram ad about WhatsApp CRM for retail. Do you offer multi-location pricing?", sender: "contact", timestamp: "2026-12-18 9:10 AM", status: "read" },
  { id: "msg-12", conversationId: "conv-4", text: "Yes we do, Ananya! Multi-location plans start at $99/month for up to 5 locations. Want me to send details?", sender: "outgoing", timestamp: "2026-12-18 9:20 AM", status: "read" },
  { id: "msg-13", conversationId: "conv-4", text: "Yes please, send them over.", sender: "contact", timestamp: "2026-12-18 9:35 AM", status: "read" },

  // conv-5 — Rohan Malhotra (route notifications, resolved)
  { id: "msg-14", conversationId: "conv-5", text: "Can WhatsApp notifications work for driver route updates?", sender: "contact", timestamp: "2026-12-21 1:00 PM", status: "read" },
  { id: "msg-15", conversationId: "conv-5", text: "Absolutely, Rohan. You can send automated route updates, delivery confirmations, and delay alerts to drivers and customers.", sender: "outgoing", timestamp: "2026-12-21 1:05 PM", status: "read" },
  { id: "msg-16", conversationId: "conv-5", text: "That's exactly what we need. Thanks!", sender: "contact", timestamp: "2026-12-21 2:15 PM", status: "read" },

  // conv-6 — Sneha Kapoor (branding package)
  { id: "msg-17", conversationId: "conv-6", text: "Hi Sneha, here are the three branding package options for Nova Design Studio.", sender: "outgoing", timestamp: "2026-12-23 1:30 PM", status: "read" },
  { id: "msg-18", conversationId: "conv-6", text: "Thanks! Send over the branding package options when ready.", sender: "contact", timestamp: "2026-12-23 3:00 PM", status: "read" },

  // conv-7 — Aditya Singh (converted, annual plan)
  { id: "msg-19", conversationId: "conv-7", text: "Your Zenith Finance account is now active on the annual plan.", sender: "outgoing", timestamp: "2026-12-10 9:00 AM", status: "read" },
  { id: "msg-20", conversationId: "conv-7", text: "Thanks for getting us set up on the annual plan!", sender: "contact", timestamp: "2026-12-10 3:00 PM", status: "read" },

  // conv-8 — Neha Agarwal (patient reminders)
  { id: "msg-21", conversationId: "conv-8", text: "Hi Neha, your clinic can use our WhatsApp reminders to reduce no-shows.", sender: "outgoing", timestamp: "2026-12-19 10:30 AM", status: "read" },
  { id: "msg-22", conversationId: "conv-8", text: "We'd like to start with patient appointment reminders.", sender: "contact", timestamp: "2026-12-19 10:45 AM", status: "read" },

  // conv-9 — Ishita Jain (tour booking confirmations)
  { id: "msg-23", conversationId: "conv-9", text: "Hi! I run Bluebird Travel and want automated booking confirmations for our tour packages.", sender: "contact", timestamp: "2026-12-20 8:20 AM", status: "read" },
  { id: "msg-24", conversationId: "conv-9", text: "No problem, Ishita — we can automate confirmation messages the moment a booking is made.", sender: "outgoing", timestamp: "2026-12-20 8:25 AM", status: "read" },
  { id: "msg-25", conversationId: "conv-9", text: "Automated booking confirmations for tour packages please.", sender: "contact", timestamp: "2026-12-20 8:30 AM", status: "read" },

  // conv-10 — Arjun Patel (construction site groups)
  { id: "msg-26", conversationId: "conv-10", text: "Hi Arjun, checking in on the WhatsApp groups for your construction sites.", sender: "outgoing", timestamp: "2026-12-22 11:00 AM", status: "read" },
  { id: "msg-27", conversationId: "conv-10", text: "We need WhatsApp groups for our 4 construction sites.", sender: "contact", timestamp: "2026-12-22 12:00 PM", status: "read" },

  // conv-11 — Vikram Joshi (fee reminders)
  { id: "msg-28", conversationId: "conv-11", text: "Hi Vikram, our system can automatically send fee reminders to parents via WhatsApp.", sender: "outgoing", timestamp: "2026-12-17 10:50 AM", status: "read" },
  { id: "msg-29", conversationId: "conv-11", text: "Can you send fee reminders to parents automatically?", sender: "contact", timestamp: "2026-12-17 11:15 AM", status: "read" },

  // conv-12 — Kavya Reddy (broadcast for event)
  { id: "msg-30", conversationId: "conv-12", text: "Hi Kavya, thanks for reaching out about your corporate event.", sender: "outgoing", timestamp: "2026-12-23 9:40 AM", status: "read" },
  { id: "msg-31", conversationId: "conv-12", text: "Large corporate event — need broadcast capability for 500 guests.", sender: "contact", timestamp: "2026-12-23 10:20 AM", status: "read" },
  { id: "msg-32", conversationId: "conv-12", text: "Our broadcast tool can handle up to 10,000 recipients per campaign. I'll send a demo link shortly.", sender: "outgoing", timestamp: "2026-12-23 10:30 AM", status: "sent" },
];

/* ------------------------------------------------------------------ */
/*  Templates (10 demo records — marked as DEMO/SAMPLE)               */
/* ------------------------------------------------------------------ */

export const templates: Template[] = [
  {
    id: "template-1",
    name: "Welcome Message [DEMO]",
    category: "Marketing",
    language: "en",
    status: "approved",
    header: "Welcome to {{businessName}}!",
    body: "Hi {{customerName}}, welcome to {{businessName}}! We're excited to have you. Reply to this message anytime if you need help.",
    footer: "Reply STOP to opt out",
    buttons: ["Visit Website", "Contact Support"],
    lastUpdated: "2026-12-15T10:00:00Z",
  },
  {
    id: "template-2",
    name: "Appointment Confirmation [DEMO]",
    category: "Utility",
    language: "en",
    status: "approved",
    header: "Appointment Confirmation",
    body: "Hi {{customerName}}, your appointment for {{service}} is confirmed on {{date}} at {{time}}. See you soon at {{businessName}}!",
    footer: "Reply RESCHEDULE to change your appointment",
    buttons: ["View Details", "Cancel"],
    lastUpdated: "2026-12-10T14:30:00Z",
  },
  {
    id: "template-3",
    name: "Appointment Reminder [DEMO]",
    category: "Utility",
    language: "en",
    status: "approved",
    header: "Reminder: Appointment Tomorrow",
    body: "Hi {{customerName}}, this is a reminder that you have an appointment tomorrow at {{time}} with {{businessName}}. Please arrive 10 minutes early.",
    footer: "Reply CANCEL to cancel",
    buttons: ["Confirm"],
    lastUpdated: "2026-12-12T09:00:00Z",
  },
  {
    id: "template-4",
    name: "Payment Reminder [DEMO]",
    category: "Utility",
    language: "en",
    status: "pending",
    header: "Payment Due",
    body: "Hi {{customerName}}, your invoice of {{amount}} is due on {{dueDate}}. Please complete payment to avoid service interruption. Pay here: {{paymentLink}}",
    footer: "Questions? Reply to this message",
    buttons: ["Pay Now", "Support"],
    lastUpdated: "2026-12-18T11:00:00Z",
  },
  {
    id: "template-5",
    name: "Order Confirmation [DEMO]",
    category: "Utility",
    language: "en",
    status: "approved",
    header: "Order Confirmed #{{orderNumber}}",
    body: "Hi {{customerName}}, thank you for your order! Order #{{orderNumber}} for {{items}} has been confirmed and is being prepared. Total: {{total}}.",
    footer: "Track your order: {{trackingLink}}",
    buttons: ["Track Order", "Support"],
    lastUpdated: "2026-12-05T16:45:00Z",
  },
  {
    id: "template-6",
    name: "Follow-up Message [DEMO]",
    category: "Marketing",
    language: "en",
    status: "pending",
    body: "Hi {{customerName}}, just checking in to see how you're getting on with {{productOrService}}. Is there anything I can help you with?",
    footer: "Reply to this message or visit our website",
    buttons: ["Schedule Call", "More Info"],
    lastUpdated: "2026-12-20T10:00:00Z",
  },
  {
    id: "template-7",
    name: "Customer Feedback Request [DEMO]",
    category: "Marketing",
    language: "en",
    status: "pending",
    header: "How did we do?",
    body: "Hi {{customerName}}, we'd love your feedback on your recent experience with {{businessName}}. It takes less than 2 minutes: {{feedbackLink}}",
    footer: "Your feedback helps us improve",
    buttons: ["Give Feedback"],
    lastUpdated: "2026-12-22T09:30:00Z",
  },
  {
    id: "template-8",
    name: "Promotional Offer [DEMO]",
    category: "Marketing",
    language: "en",
    status: "rejected",
    header: "Special Offer Just for You!",
    body: "Hi {{customerName}}, enjoy 20% off your next purchase with code WELCOME20. Valid until {{expiryDate}}. Shop now: {{shopLink}}",
    footer: "Reply STOP to opt out",
    buttons: ["Shop Now"],
    lastUpdated: "2026-11-28T14:00:00Z",
  },
  {
    id: "template-9",
    name: "Thank You Message [DEMO]",
    category: "Utility",
    language: "en",
    status: "approved",
    body: "Thank you {{customerName}} for choosing {{businessName}}! We appreciate your business. Have a wonderful day!",
    footer: "Reply STOP to opt out",
    buttons: [],
    lastUpdated: "2026-12-01T11:15:00Z",
  },
  {
    id: "template-10",
    name: "Lead Follow-up [DEMO]",
    category: "Marketing",
    language: "en",
    status: "pending",
    header: "Next Steps",
    body: "Hi {{customerName}}, thanks for your interest in {{productOrService}}. I'd love to schedule a quick call to discuss your needs. Are you available {{suggestedTime}}?",
    footer: "Reply with a time that works for you",
    buttons: ["Schedule Call"],
    lastUpdated: "2026-12-24T08:00:00Z",
  },
];

/* ------------------------------------------------------------------ */
/*  Broadcasts (4 demo records)                                       */
/* ------------------------------------------------------------------ */

export const broadcasts: Broadcast[] = [
  {
    id: "broadcast-1",
    name: "Q1 Product Launch [DEMO]",
    description: "Announcing our new WhatsApp automation features to all leads.",
    status: "completed",
    templateId: "template-1",
    templateName: "Welcome Message [DEMO]",
    audience: "All Contacts (15 recipients)",
    audienceFilter: { stages: ["new", "warm", "hot"], tags: [], excludeOptedOut: true },
    scheduledDate: null,
    createdDate: "2026-12-15T09:00:00Z",
    sent: 15,
    delivered: 14,
    read: 12,
    failed: 1,
    replied: 4,
  },
  {
    id: "broadcast-2",
    name: "Holiday Hours Notice [DEMO]",
    description: "Notifying customers about holiday operating hours.",
    status: "scheduled",
    templateId: "template-9",
    templateName: "Thank You Message [DEMO]",
    audience: "Warm & Hot Leads (8 recipients)",
    audienceFilter: { stages: ["warm", "hot"], tags: [], excludeOptedOut: true },
    scheduledDate: "2026-12-30T09:00:00Z",
    createdDate: "2026-12-20T14:00:00Z",
    sent: 0,
    delivered: 0,
    read: 0,
    failed: 0,
    replied: 0,
  },
  {
    id: "broadcast-3",
    name: "Winter Promo Campaign [DEMO]",
    description: "Seasonal discount offer for retail and e-commerce contacts.",
    status: "draft",
    templateId: "template-8",
    templateName: "Promotional Offer [DEMO]",
    audience: "New Leads with Retail tag (3 recipients)",
    audienceFilter: { stages: ["new"], tags: ["Retail"], excludeOptedOut: true },
    scheduledDate: null,
    createdDate: "2026-12-22T11:00:00Z",
    sent: 0,
    delivered: 0,
    read: 0,
    failed: 0,
    replied: 0,
  },
  {
    id: "broadcast-4",
    name: "Feedback Survey [DEMO]",
    description: "Post-service feedback request to converted customers.",
    status: "draft",
    templateId: "template-7",
    templateName: "Customer Feedback Request [DEMO]",
    audience: "Converted customers (2 recipients)",
    audienceFilter: { stages: ["converted"], tags: [], excludeOptedOut: true },
    scheduledDate: null,
    createdDate: "2026-12-23T10:00:00Z",
    sent: 0,
    delivered: 0,
    read: 0,
    failed: 0,
    replied: 0,
  },
];

/* ------------------------------------------------------------------ */
/*  Dashboard Stats (reflects actual demo records)                    */
/* ------------------------------------------------------------------ */

export const dashboardStats: DashboardStats = {
  newLeads: contacts.filter((c) => c.stage === "new").length,
  totalLeads: contacts.length,
  upcomingBookings: bookings.filter((b) => b.status === "upcoming").length,
  messagesSent: messages.filter((m) => m.sender === "outgoing").length,
};

export const chartData: Array<{ name: string; leads: number }> = [
  { name: "Mon", leads: 2 },
  { name: "Tue", leads: 3 },
  { name: "Wed", leads: 4 },
  { name: "Thu", leads: 1 },
  { name: "Fri", leads: 3 },
  { name: "Sat", leads: 1 },
  { name: "Sun", leads: 1 },
];

export const leadDistribution: Array<{ name: string; value: number; color: string }> = [
  { name: "New", value: contacts.filter((c) => c.stage === "new").length, color: "#64748B" },
  { name: "Warm", value: contacts.filter((c) => c.stage === "warm").length, color: "#f59e0b" },
  { name: "Hot", value: contacts.filter((c) => c.stage === "hot").length, color: "#ef4444" },
  { name: "Converted", value: contacts.filter((c) => c.stage === "converted").length, color: "#059669" },
  { name: "Lost", value: contacts.filter((c) => c.stage === "lost").length, color: "#9ca3af" },
];

export const messageActivity: Array<{ name: string; sent: number; received: number }> = [
  { name: "Mon", sent: 6, received: 4 },
  { name: "Tue", sent: 5, received: 6 },
  { name: "Wed", sent: 4, received: 3 },
  { name: "Thu", sent: 7, received: 5 },
  { name: "Fri", sent: 3, received: 2 },
  { name: "Sat", sent: 2, received: 1 },
  { name: "Sun", sent: 1, received: 1 },
];

export interface FollowUp {
  id: string;
  contactName: string;
  time: string;
  stage: string;
}

export const followUps: FollowUp[] = [
  { id: "1", contactName: "Rahul Mehta", time: "Today, 2:00 PM", stage: "Hot" },
  { id: "2", contactName: "Arjun Patel", time: "Today, 2:00 PM", stage: "Hot" },
  { id: "3", contactName: "Priya Verma", time: "Dec 29, 10:00 AM", stage: "Warm" },
  { id: "4", contactName: "Sneha Kapoor", time: "Dec 29", stage: "Hot" },
];

export const upcomingBookings: Booking[] = bookings.filter((b) => b.status === "upcoming");

export const recentConversations: Array<{ id: string; contactName: string; lastMessage: string; timestamp: string; unread: boolean }> = conversations.map((c) => ({
  id: c.id,
  contactName: c.contactName,
  lastMessage: c.lastMessage || "",
  timestamp: c.lastMessageTime || c.timestamp || "",
  unread: c.unread ?? false,
}));

/* ------------------------------------------------------------------ */
/*  Helper for tests / reset                                          */
/* ------------------------------------------------------------------ */

/**
 * Returns a snapshot of all demo data collections. Useful for resetting
 * or inspecting demo state without mutating the live arrays.
 */
export function getDemoDataSnapshot() {
  return {
    contacts: [...contacts],
    conversations: [...conversations],
    messages: [...messages],
    bookings: [...bookings],
    services: [...services],
    templates: [...templates],
    broadcasts: [...broadcasts],
    leadStages: [...leadStages],
  };
}
