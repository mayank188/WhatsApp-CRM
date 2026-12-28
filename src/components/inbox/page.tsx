"use client";

import { useCallback, useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { RefreshCw, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Drawer } from "@/components/ui/drawer";
import {
  getConversations,
  getConversation,
  getMessages,
  sendMessage,
  resolveConversation,
  reopenConversation,
  takeOverFromBot,
  returnToBot,
  updateLeadStage,
  updateContactNotes,
  type ConversationFilters,
  type SendMessageInput,
} from "@/lib/services/inbox";
import { ConversationList } from "@/components/inbox/conversation-list";
import { ChatWindow } from "@/components/inbox/chat-window";
import { CustomerDetails } from "@/components/inbox/customer-details";
import { ToastContainer } from "@/components/ui/toast";
import { useToast } from "@/components/ui/use-toast";
import type { Conversation, Message } from "@/types";

const DEFAULT_FILTERS: ConversationFilters = { status: "all", search: "" };

export default function InboxPage() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversation, setActiveConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [conversationsLoading, setConversationsLoading] = useState(true);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<ConversationFilters>(DEFAULT_FILTERS);
  const [mobileView, setMobileView] = useState<"list" | "chat">("list");
  const [customerDrawerOpen, setCustomerDrawerOpen] = useState(false);
  const { toast } = useToast();

  const isMobile = typeof window !== "undefined" && window.innerWidth < 768;

  const fetchConversations = useCallback(async () => {
    setConversationsLoading(true);
    setError(null);
    try {
      const data = await getConversations(filters);
      setConversations(data);
      setActiveConversation((current) => {
        const next = current && data.some((item) => item.id === current.id)
          ? current
          : data[0] ?? null;
        if (isMobile && next && next.id !== current?.id) setMobileView("chat");
        return next;
      });
    } catch {
      setError("Failed to load conversations");
      toast({ title: "Error", variant: "destructive", description: "Unable to load conversations" });
    } finally {
      setConversationsLoading(false);
    }
  }, [filters, toast, isMobile]);

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const handleResize = () => {
        const wasMobile = isMobile;
        // isMobile is const, but we check window width here
        if (window.innerWidth >= 768) {
          setMobileView("list");
          setCustomerDrawerOpen(false);
        }
      };
      window.addEventListener("resize", handleResize);
      return () => window.removeEventListener("resize", handleResize);
    }
  }, [isMobile]);

  const handleSelectConversation = useCallback((conv: Conversation) => {
    setActiveConversation(conv);
    setError(null);
    if (isMobile) {
      setMobileView("chat");
      setCustomerDrawerOpen(false);
    }
  }, [isMobile]);

  useEffect(() => {
    if (!activeConversation?.id) {
      setMessages([]);
      setMessagesLoading(false);
      return;
    }

    let cancelled = false;
    const conversationId = activeConversation.id;
    setMessages([]);
    setMessagesLoading(true);
    setError(null);

    Promise.all([getConversation(conversationId), getMessages(conversationId)])
      .then(([conversation, loadedMessages]) => {
        if (cancelled) return;
        setMessages(loadedMessages);
        if (conversation) {
          setActiveConversation((current) => current?.id === conversationId ? { ...current, ...conversation } : current);
          setConversations((current) => current.map((item) => item.id === conversationId ? { ...item, ...conversation } : item));
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError("Failed to load conversation messages");
          toast({ title: "Error", variant: "destructive", description: "Unable to load messages" });
        }
      })
      .finally(() => {
        if (!cancelled) setMessagesLoading(false);
      });

    return () => { cancelled = true; };
  }, [activeConversation?.id, toast]);

  const handleSendMessage = useCallback(async (text: string, files: File[]) => {
    if (!activeConversation) return;
    const input: SendMessageInput = {
      conversationId: activeConversation.id,
      text,
      files,
    };
    try {
      const newMsg = await sendMessage(input);
      setMessages((prev) => [...prev, newMsg]);
      setConversations((prev) =>
        prev.map((c) =>
          c.id === activeConversation!.id
            ? { ...c, lastMessage: text, lastMessageTime: newMsg.timestamp }
            : c
        )
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send message");
      toast({ title: "Error", variant: "destructive", description: "Message failed to send" });
      throw err;
    }
  }, [activeConversation, toast]);

  const handleResolve = useCallback(async () => {
    if (!activeConversation) return;
    try {
      await resolveConversation(activeConversation.id);
      setConversations((prev) =>
        prev.map((c) =>
          c.id === activeConversation!.id ? { ...c, status: "resolved" } : c
        )
      );
      setActiveConversation((prev) =>
        prev ? { ...prev, status: "resolved" } : null
      );
      toast({ title: "Resolved", description: "Conversation marked as resolved" });
    } catch {
      toast({ title: "Error", variant: "destructive", description: "Failed to resolve conversation" });
    }
  }, [activeConversation, toast]);

  const handleReopen = useCallback(async () => {
    if (!activeConversation) return;
    try {
      await reopenConversation(activeConversation.id);
      setConversations((prev) =>
        prev.map((c) =>
          c.id === activeConversation!.id ? { ...c, status: "active" } : c
        )
      );
      setActiveConversation((prev) =>
        prev ? { ...prev, status: "active" } : null
      );
      toast({ title: "Reopened", description: "Conversation reopened" });
    } catch {
      toast({ title: "Error", variant: "destructive", description: "Failed to reopen conversation" });
    }
  }, [activeConversation, toast]);

  const handleTakeOver = useCallback(async () => {
    if (!activeConversation) return;
    try {
      await takeOverFromBot(activeConversation.id);
      setConversations((prev) =>
        prev.map((c) =>
          c.id === activeConversation!.id ? { ...c, status: "human" } : c
        )
      );
      setActiveConversation((prev) =>
        prev ? { ...prev, status: "human" } : null
      );
      toast({ title: "Taken over", description: "You are now handling this conversation" });
    } catch {
      toast({ title: "Error", variant: "destructive", description: "Failed to take over conversation" });
    }
  }, [activeConversation, toast]);

  const handleReturnToBot = useCallback(async () => {
    if (!activeConversation) return;
    try {
      await returnToBot(activeConversation.id);
      setConversations((prev) =>
        prev.map((c) =>
          c.id === activeConversation!.id ? { ...c, status: "bot" } : c
        )
      );
      setActiveConversation((prev) =>
        prev ? { ...prev, status: "bot" } : null
      );
      toast({ title: "Returned to bot", description: "Bot will handle this conversation" });
    } catch {
      toast({ title: "Error", variant: "destructive", description: "Failed to return to bot" });
    }
  }, [activeConversation, toast]);

  const handleUpdateStage = useCallback(async (stage: string) => {
    if (!activeConversation) return;
    try {
      await updateLeadStage(activeConversation.id, stage);
      setConversations((prev) =>
        prev.map((c) =>
          c.id === activeConversation!.id ? { ...c, leadStage: stage } : c
        )
      );
      setActiveConversation((prev) =>
        prev ? { ...prev, leadStage: stage } : null
      );
      toast({ title: "Stage updated", description: `Lead stage changed to ${stage}` });
    } catch {
      toast({ title: "Error", variant: "destructive", description: "Failed to update lead stage" });
    }
  }, [activeConversation, toast]);

  const handleUpdateNotes = useCallback(async (notes: string) => {
    if (!activeConversation) return;
    try {
      await updateContactNotes(activeConversation.contactId, notes);
      setConversations((prev) => prev.map((item) => item.id === activeConversation.id ? { ...item, notes } : item));
      setActiveConversation((prev) => prev?.id === activeConversation.id ? { ...prev, notes } : prev);
      toast({ title: "Notes saved", description: "Contact notes have been updated" });
    } catch {
      toast({ title: "Error", variant: "destructive", description: "Failed to save notes" });
    }
  }, [activeConversation, toast]);

  const handleRefresh = useCallback(() => {
    fetchConversations();
  }, [fetchConversations]);

  const handleBackToList = () => {
    if (isMobile) {
      setMobileView("list");
    }
  };

  const handleOpenCustomerDrawer = () => {
    setCustomerDrawerOpen(true);
  };

  // Render mobile or desktop layout
  const renderMobileList = () => (
    <div className="flex-1 flex flex-col border-r border-border bg-surface">
      <div className="p-4 border-b border-border flex items-center justify-between">
        <h2 className="text-lg font-semibold text-text">Conversations</h2>
        <Button variant="outline" size="sm" onClick={handleRefresh} className="px-2">
          <RefreshCw className="w-4 h-4" />
        </Button>
      </div>
      <ConversationList
        conversations={conversations}
        activeId={activeConversation?.id || null}
        onSelect={handleSelectConversation}
        loading={conversationsLoading}
        activeFilter={filters.status ?? "all"}
        onFilterChange={(status) =>
          setFilters((prev) => ({ ...prev, status: status as ConversationFilters["status"] }))
        }
      />
    </div>
  );

  const renderMobileChat = () => (
    <div className="flex-1 flex flex-col">
      <div className="p-4 border-b border-border bg-surface flex items-center justify-between">
        <button
          onClick={handleBackToList}
          className="flex items-center gap-2 text-sm font-medium text-text hover:text-text transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>
        <Button variant="outline" size="sm" onClick={handleOpenCustomerDrawer}>
          Details
        </Button>
      </div>
      <ChatWindow
        conversation={activeConversation}
        messages={messages}
        loading={messagesLoading}
        error={error}
        onSend={handleSendMessage}
        onRetry={fetchConversations}
        onResolve={handleResolve}
        onReopen={handleReopen}
        onTakeOver={handleTakeOver}
        onReturnToBot={handleReturnToBot}
      />
    </div>
  );

  const renderDesktop = () => (
    <div className="flex h-full w-full gap-0">
      <div className="hidden lg:flex lg:w-1/4 flex-col border-r border-border bg-surface">
        <div className="p-4 border-b border-border flex items-center justify-between">
          <h2 className="text-sm font-semibold text-text-muted uppercase tracking-wider">Conversations</h2>
          <Button variant="outline" size="sm" onClick={handleRefresh} className="px-2">
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>
        <ConversationList
          conversations={conversations}
          activeId={activeConversation?.id || null}
          onSelect={handleSelectConversation}
          loading={conversationsLoading}
          activeFilter={filters.status ?? "all"}
          onFilterChange={(status) =>
            setFilters((prev) => ({ ...prev, status: status as ConversationFilters["status"] }))
          }
        />
      </div>
      <div className="flex-1 flex flex-col min-w-0">
        <ChatWindow
          conversation={activeConversation}
          messages={messages}
          loading={messagesLoading}
          error={error}
          onSend={handleSendMessage}
          onRetry={fetchConversations}
          onResolve={handleResolve}
          onReopen={handleReopen}
          onTakeOver={handleTakeOver}
          onReturnToBot={handleReturnToBot}
        />
      </div>
      <div className="hidden lg:flex lg:w-96 flex-col border-l border-border bg-surface">
        <CustomerDetails
          conversation={activeConversation}
          onResolve={handleResolve}
          onReopen={handleReopen}
          onTakeOver={handleTakeOver}
          onReturnToBot={handleReturnToBot}
          onUpdateStage={handleUpdateStage}
          onUpdateNotes={handleUpdateNotes}
          loading={messagesLoading || conversationsLoading}
        />
      </div>
    </div>
  );

  return (
    <DashboardLayout title="Inbox" breadcrumb={["Home", "Inbox"]}>
      <ToastContainer />
      {isMobile ? (
        <div className="flex h-full w-full gap-0">
          {mobileView === "list" ? renderMobileList() : renderMobileChat()}
        </div>
      ) : renderDesktop()}

      {/* Mobile: Customer Details Drawer */}
      <Drawer
        open={customerDrawerOpen}
        onOpenChange={setCustomerDrawerOpen}
        title="Customer Details"
        side="right"
        width="w-80"
      >
        {activeConversation && (
          <CustomerDetails
            conversation={activeConversation}
            onResolve={handleResolve}
            onReopen={handleReopen}
            onTakeOver={handleTakeOver}
            onReturnToBot={handleReturnToBot}
            onUpdateStage={handleUpdateStage}
            onUpdateNotes={handleUpdateNotes}
            loading={messagesLoading || conversationsLoading}
          />
        )}
      </Drawer>
    </DashboardLayout>
  );
}
