"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Bot,
  MessageSquarePlus,
  Send,
  Sparkles,
  Trash2,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

interface Msg {
  id: string;
  role: "user" | "assistant";
  content: string;
  streaming?: boolean;
}

interface Conversation {
  id: string;
  title: string;
  preview: string;
  updatedAt: string;
}

const SUGGESTIONS = [
  "Create a 4-day muscle-building workout",
  "Give me a 2000 kcal vegetarian meal plan",
  "How do I lose belly fat safely?",
  "What should I eat before a workout?",
];

export function ChatInterface() {
  const router = useRouter();
  const [messages, setMessages] = React.useState<Msg[]>([]);
  const [input, setInput] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [conversationId, setConversationId] = React.useState<string | null>(null);
  const [history, setHistory] = React.useState<Conversation[]>([]);
  const [drawer, setDrawer] = React.useState(false);

  const scrollRef = React.useRef<HTMLDivElement>(null);
  const abortRef = React.useRef<AbortController | null>(null);

  React.useEffect(() => {
    loadHistory();
  }, []);

  React.useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages]);

  async function loadHistory() {
    try {
      const res = await fetch("/api/ai/conversations");
      const json = await res.json();
      if (json.success) setHistory(json.data);
    } catch {
      /* ignore */
    }
  }

  async function send(text: string) {
    const content = text.trim();
    if (!content || loading) return;

    const userMsg: Msg = { id: crypto.randomUUID(), role: "user", content };
    const assistantMsg: Msg = {
      id: crypto.randomUUID(),
      role: "assistant",
      content: "",
      streaming: true,
    };
    setMessages((m) => [...m, userMsg, assistantMsg]);
    setInput("");
    setLoading(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ conversationId, message: content }),
        signal: controller.signal,
      });

      const newConvId = res.headers.get("X-Conversation-Id");
      if (newConvId) setConversationId(newConvId);

      if (!res.body) throw new Error("No stream");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        setMessages((m) =>
          m.map((msg) =>
            msg.id === assistantMsg.id ? { ...msg, content: buffer } : msg
          )
        );
      }

      setMessages((m) =>
        m.map((msg) =>
          msg.id === assistantMsg.id ? { ...msg, streaming: false } : msg
        )
      );
      loadHistory();
    } catch (err) {
      if ((err as Error).name !== "AbortError") {
        setMessages((m) =>
          m.map((msg) =>
            msg.id === assistantMsg.id
              ? {
                  ...msg,
                  streaming: false,
                  content:
                    "Sorry, I hit an error. Please try again in a moment.",
                }
              : msg
          )
        );
      }
    } finally {
      setLoading(false);
    }
  }

  function newChat() {
    setMessages([]);
    setConversationId(null);
    setDrawer(false);
  }

  async function removeChat(id: string) {
    await fetch(`/api/ai/conversations?id=${id}`, { method: "DELETE" });
    setHistory((h) => h.filter((c) => c.id !== id));
  }

  return (
    <div className="flex h-[calc(100vh-4rem)]">
      {/* History sidebar (desktop) */}
      <div className="hidden w-64 shrink-0 flex-col border-r border-border/60 md:flex">
        <div className="p-3">
          <Button
            variant="outline"
            className="w-full justify-start gap-2"
            onClick={newChat}
          >
            <MessageSquarePlus className="h-4 w-4" /> New chat
          </Button>
        </div>
        <ScrollArea className="flex-1 px-2">
          <div className="space-y-1 pb-4">
            {history.length === 0 && (
              <p className="px-3 py-4 text-xs text-muted-foreground">
                No conversations yet.
              </p>
            )}
            {history.map((c) => (
              <div
                key={c.id}
                className={cn(
                  "group flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors",
                  c.id === conversationId
                    ? "bg-muted"
                    : "hover:bg-muted/60"
                )}
              >
                <button
                  className="flex-1 truncate text-left"
                  onClick={() => router.refresh()}
                >
                  <span className="block truncate font-medium">{c.title}</span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {c.preview}
                  </span>
                </button>
                <button
                  onClick={() => removeChat(c.id)}
                  className="opacity-0 transition-opacity hover:text-destructive group-hover:opacity-100"
                  aria-label="Delete"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </ScrollArea>
      </div>

      {/* Chat column */}
      <div className="flex flex-1 flex-col">
        {/* Mobile top bar */}
        <div className="flex items-center gap-2 border-b border-border/60 px-4 py-2 md:hidden">
          <Button variant="ghost" size="icon" onClick={() => setDrawer(true)}>
            <MessageSquarePlus className="h-5 w-5" />
          </Button>
          <span className="font-display font-semibold">AI Coach</span>
        </div>

        <ScrollArea ref={scrollRef} className="flex-1">
          {messages.length === 0 ? (
            <EmptyState onPick={send} />
          ) : (
            <div className="mx-auto max-w-3xl space-y-6 px-4 py-6">
              {messages.map((m) => (
                <ChatBubble key={m.id} msg={m} />
              ))}
            </div>
          )}
        </ScrollArea>

        {/* Composer */}
        <div className="border-t border-border/60 bg-background/80 p-3 backdrop-blur-xl">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            className="mx-auto flex max-w-3xl items-center gap-2"
          >
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask your AI coach anything…"
              disabled={loading}
              className="h-11"
            />
            <Button
              type="submit"
              size="icon"
              variant="gradient"
              className="h-11 w-11 shrink-0"
              disabled={loading || !input.trim()}
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
          <p className="mx-auto mt-2 max-w-3xl text-center text-[11px] text-muted-foreground">
            FitLife AI can make mistakes. Not a substitute for professional
            medical advice.
          </p>
        </div>
      </div>

      {/* Mobile drawer */}
      {drawer && (
        <div
          className="fixed inset-0 z-50 bg-black/50 md:hidden"
          onClick={() => setDrawer(false)}
        >
          <div
            className="absolute left-0 top-0 h-full w-72 border-r border-border/60 bg-card p-3"
            onClick={(e) => e.stopPropagation()}
          >
            <Button
              variant="outline"
              className="w-full justify-start gap-2"
              onClick={newChat}
            >
              <MessageSquarePlus className="h-4 w-4" /> New chat
            </Button>
            <div className="mt-3 space-y-1">
              {history.map((c) => (
                <div key={c.id} className="flex items-center gap-2">
                  <button
                    className="flex-1 truncate rounded-lg px-3 py-2 text-left text-sm hover:bg-muted"
                    onClick={() => {
                      setDrawer(false);
                      router.refresh();
                    }}
                  >
                    {c.title}
                  </button>
                  <button onClick={() => removeChat(c.id)}>
                    <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ChatBubble({ msg }: { msg: Msg }) {
  const isUser = msg.role === "user";
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn("flex gap-3", isUser && "flex-row-reverse")}
    >
      <div
        className={cn(
          "flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
          isUser
            ? "bg-muted text-foreground"
            : "bg-brand-gradient text-white"
        )}
      >
        {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
      </div>
      <div
        className={cn(
          "max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed",
          isUser
            ? "bg-primary text-primary-foreground"
            : "bg-muted/60"
        )}
      >
        {msg.content ? (
          <p className="whitespace-pre-wrap">{msg.content}</p>
        ) : (
          <span className="inline-flex gap-1">
            <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground/60 [animation-delay:-0.3s]" />
            <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground/60 [animation-delay:-0.15s]" />
            <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground/60" />
          </span>
        )}
      </div>
    </motion.div>
  );
}

function EmptyState({ onPick }: { onPick: (s: string) => void }) {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-16 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-gradient text-white shadow-lg shadow-primary/30">
        <Sparkles className="h-7 w-7" />
      </div>
      <h2 className="mt-5 font-display text-2xl font-bold tracking-tight">
        How can I help you today?
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Your AI fitness coach is ready. Ask anything about training, nutrition,
        or your progress.
      </p>
      <div className="mt-7 grid w-full gap-2 sm:grid-cols-2">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            onClick={() => onPick(s)}
            className="rounded-xl border border-border/60 bg-card p-3 text-left text-sm transition-colors hover:border-primary/40 hover:bg-primary/5"
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}
