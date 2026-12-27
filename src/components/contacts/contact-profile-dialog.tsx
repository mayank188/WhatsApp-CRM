"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, Phone, Mail, MapPin, User as UserIcon, Tag, Clock, FileText, Calendar, MessageCircle, ChevronLeft, X, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import {
  getContactProfile,
  updateContact,
  deleteContact,
  getContactConversations,
  getContactBookings,
} from "@/lib/services/contacts";
import { ToastContainer } from "@/components/ui/toast";
import { useToast } from "@/components/ui/use-toast";
import type { Contact, Conversation, Booking } from "@/types";

const STAGE_CONFIG: Record<string, { label: string; color: string }> = {
  new: { label: "New", color: "#64748B" },
  warm: { label: "Warm", color: "#f59e0b" },
  hot: { label: "Hot", color: "#ef4444" },
  converted: { label: "Converted", color: "#059669" },
  lost: { label: "Lost", color: "#9ca3af" },
};

interface ContactProfileDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  contactId: string;
  onRefresh?: () => void;
}

export function ContactProfileDialog({
  open,
  onOpenChange,
  contactId,
  onRefresh,
}: ContactProfileDialogProps) {
  const [contact, setContact] = useState<Contact | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (!open || !contactId) return;
    loadContact();
  }, [open, contactId]);

  const loadContact = async () => {
    setLoading(true);
    try {
      const profile = await getContactProfile(contactId);
      setContact(profile.contact);
      setConversations(profile.conversations);
      setBookings(profile.bookings);
    } catch {
      toast({ title: "Error", variant: "destructive", description: "Failed to load contact profile" });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (data: any) => {
    if (!contact) return;
    try {
      await updateContact(contact.id, data);
      setEditing(false);
      toast({ title: "Updated", description: "Contact details saved" });
      loadContact();
      onRefresh?.();
    } catch {
      toast({ title: "Error", variant: "destructive", description: "Failed to save changes" });
    }
  };

  const handleDelete = () => {
    if (!contact || !window.confirm(`Delete contact "${contact.name}"?`)) return;
    try {
      deleteContact(contact.id);
      toast({ title: "Deleted", description: "Contact has been deleted" });
      onOpenChange(false);
      onRefresh?.();
    } catch {
      toast({ title: "Error", variant: "destructive", description: "Failed to delete contact" });
    }
  };

  if (!open) return null;

  if (loading) {
    return (
      <div className="fixed inset-0 z-[500] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
        <div className="bg-surface rounded-xl shadow-xl w-full max-w-2xl p-6">
          <div className="flex flex-col items-center justify-center h-64">
            <div className="h-8 w-32 rounded-md bg-surface animate-skeleton mb-4" />
            <div className="h-4 w-1/3 rounded-md bg-surface animate-skeleton" />
          </div>
        </div>
      </div>
    );
  }

  if (!contact) {
    return null;
  }

  const stageName = contact.stage || "new";
  const stage = STAGE_CONFIG[stageName] || {
    label: stageName,
    color: "#64748B",
  };
  const customFields = contact.customFields || {};
  const tags = contact.tags || [];

  return (
    <div className="fixed inset-0 z-[500] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm" onClick={() => onOpenChange(false)}>
      <div
        className="bg-surface rounded-xl shadow-xl w-full max-w-3xl p-6 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <button
              onClick={() => onOpenChange(false)}
              className="flex items-center gap-1 hover:text-text transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div>
              <h2 className="text-xl font-bold text-text">{contact.name}</h2>
              <p className="text-text-muted">{contact.phone} • {contact.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className={cn(
              "text-[10px] px-2 py-1",
              `bg-${stage.color}20 text-${stage.color}`,
              `border-${stage.color}/20`
            )}>
              {stage.label}
            </Badge>
            <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
              Edit
            </Button>
            <Button variant="destructive" size="sm" onClick={handleDelete}>
              Delete
            </Button>
            <Button variant="ghost" size="sm" onClick={() => onOpenChange(false)}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Left column */}
          <div className="lg:col-span-1 flex flex-col gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="font-semibold">Contact Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-semibold">
                    {contact.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-text">{contact.name}</p>
                    <p className="text-xs text-text-muted">{contact.source}</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <Phone className="w-4 h-4 text-text-muted shrink-0" />
                    <span className="text-sm text-text">{contact.phone}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Mail className="w-4 h-4 text-text-muted shrink-0" />
                    <span className="text-sm text-text">{contact.email}</span>
                  </div>
                </div>
                <div className="pt-2 border-t border-border/50">
                  <p className="text-xs font-semibold text-text-muted uppercase tracking-wider">Custom Fields</p>
                  <div className="space-y-1">
                    {Object.entries(customFields).map(([key, value]) => (
                      <div key={key} className="flex justify-between text-xs text-text-muted">
                        <span>{key}</span>
                        <span className="text-text">{value}</span>
                      </div>
                    ))}
                  </div>
                  {Object.keys(customFields).length === 0 && (
                    <p className="text-xs text-text-light">No custom fields</p>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="font-semibold">Lead Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: stage.color }} />
                  <span className="text-sm font-medium text-text">{stage.label}</span>
                </div>
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-text-muted uppercase tracking-wider">Last Interaction</p>
                  <p className="text-sm text-text">{contact.lastInteraction}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-text-muted uppercase tracking-wider">Follow-up Date</p>
                  <p className="text-sm text-text">
                    {contact.followUpDate || "Not set"}
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="font-semibold">Tags</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <Badge key={tag} variant="outline" className="text-[10px] px-2 py-1">
                      {tag}
                    </Badge>
                  ))}
                  {tags.length === 0 && (
                    <p className="text-xs text-text-light">No tags</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right column */}
          <div className="lg:col-span-3 flex flex-col gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="font-semibold">Conversation History</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-border/50">
                  {conversations.length > 0 ? (
                    conversations.map((conv) => (
                      <div key={conv.id} className="flex items-center gap-3 p-4 last:pb-0">
                        <div className="w-8 h-8 rounded-full bg-surface flex items-center justify-center text-text-muted">
                          {conv.contactName.charAt(0)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-text truncate">{conv.contactName}</p>
                          <p className="text-xs text-text-muted truncate">{conv.lastMessage}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-text-muted">{conv.lastMessageTime}</span>
                          <Badge
                            variant={conv.status === "bot" ? "warning" : "default"}
                            className="text-[10px] px-2 py-1"
                          >
                            {conv.status}
                          </Badge>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-8 text-center">
                      <MessageCircle className="w-12 h-12 text-text-light mb-2" />
                      <p className="text-sm text-text-muted">No conversation history</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="font-semibold">Booking History</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-border/50">
                  {bookings.length > 0 ? (
                    bookings.map((booking) => (
                      <div key={booking.id} className="flex items-center justify-between p-4 last:pb-0">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-sm font-medium">
                            {booking.contactName?.charAt(0) || "?"}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-text truncate">{booking.service}</p>
                            <p className="text-xs text-text-muted">{booking.date} • {booking.time}</p>
                          </div>
                        </div>
                        <Badge variant="default" className="text-[10px]">
                          {booking.status}
                        </Badge>
                      </div>
                    ))
                  ) : (
                    <div className="p-8 text-center">
                      <Calendar className="w-12 h-12 text-text-light mb-2" />
                      <p className="text-sm text-text-muted">No booking history</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="font-semibold">Notes</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="p-4 rounded-lg bg-surface/50 border border-border/50">
                  {contact.notes || (
                    <p className="text-sm text-text-light">No notes yet</p>
                  )}
                </div>
                <div className="p-4 border-t border-border/50 flex justify-end gap-2">
                  {!editing && (
                    <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
                      Edit Notes
                    </Button>
                  )}
                  {editing && (
                    <>
                      <textarea
                        className="w-48 h-24 rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-border-focus"
                        placeholder="Add notes..."
                      />
                      <Button variant="outline" size="sm" onClick={() => setEditing(false)}>
                        Cancel
                      </Button>
                      <Button size="sm" onClick={() => { setEditing(false); }} disabled={!editing}>
                        Save
                      </Button>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
