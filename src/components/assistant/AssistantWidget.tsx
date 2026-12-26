"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowUp,
  Bot,
  Loader2,
  MessageCircle,
  RotateCcw,
  Sparkles,
  X,
} from "lucide-react";
import {
  ApiError,
  api,
  errorMessage,
  money,
  type AiChatResponse,
  type AiListing,
} from "@/lib/bechedaw";
import { cn } from "@/lib/utils";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  listings?: AiListing[];
  error?: boolean;
};

const SUGGESTIONS = [
  "Laptop under 45,000 BDT",
  "Used iPhone in Dhaka",
  "Books for a student",
  "Something for my home office",
];

const WELCOME: ChatMessage = {
  id: "welcome",
  role: "assistant",
  content:
    "Assalamu alaikum! I'm the Bechedaw Assistant. Tell me what you're looking for — a budget, category, condition or area — and I'll search the live marketplace for you.",
};

function newId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function renderInline(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\))/g);
  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={index} className="font-semibold text-foreground">
          {part.slice(2, -2)}
        </strong>
      );
    }
    const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(part);
    if (link) {
      const [, label, href] = link;
      if (href.startsWith("/") || href.startsWith("https://")) {
        return (
          <Link
            key={index}
            href={href}
            onClick={() => window.dispatchEvent(new Event("bechedaw:assistant-close"))}
            className="font-medium text-primary underline decoration-primary/40 underline-offset-2 hover:decoration-primary"
          >
            {label}
          </Link>
        );
      }
      return <span key={index}>{label}</span>;
    }
    return <span key={index}>{part}</span>;
  });
}

export default function AssistantWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [configured, setConfigured] = useState<boolean | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const healthChecked = useRef(false);
  const launcherRef = useRef<HTMLButtonElement>(null);

  const checkHealth = useCallback(async () => {
    if (healthChecked.current) return;
    healthChecked.current = true;
    try {
      const res = await api<{ data?: { configured?: boolean }; configured?: boolean }>(
        "/api/ai/health",
      );
      const value = res.data?.configured ?? res.configured;
      setConfigured(typeof value === "boolean" ? value : null);
    } catch {
      setConfigured(null);
    }
  }, []);

  useEffect(() => {
    const onOpen = () => {
      setOpen(true);
      checkHealth();
    };
    const onClose = () => setOpen(false);
    window.addEventListener("bechedaw:assistant-open", onOpen);
    window.addEventListener("bechedaw:assistant-close", onClose);
    return () => {
      window.removeEventListener("bechedaw:assistant-open", onOpen);
      window.removeEventListener("bechedaw:assistant-close", onClose);
    };
  }, [checkHealth]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        launcherRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    const timer = window.setTimeout(() => inputRef.current?.focus(), 120);
    return () => {
      document.removeEventListener("keydown", onKey);
      window.clearTimeout(timer);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const node = scrollRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [messages, open, sending]);

  const sendMessage = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || sending) return;

    const userMessage: ChatMessage = { id: newId(), role: "user", content: text };
    const history = messages
      .filter((message) => !message.error && message.id !== "welcome")
      .slice(-8)
      .map((message) => ({ role: message.role, content: message.content }));

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setSending(true);

    try {
      const res = await api<AiChatResponse>("/api/ai/chat", {
        method: "POST",
        body: JSON.stringify({ message: text, history }),
      });
      setMessages((prev) => [
        ...prev,
        {
          id: newId(),
          role: "assistant",
          content: res.data?.reply || "I couldn't find a helpful answer for that.",
          listings: res.data?.listings || [],
        },
      ]);
    } catch (error) {
      let friendly = errorMessage(error, "The assistant could not respond right now.");
      if (error instanceof ApiError) {
        if (error.code === "AI_NOT_CONFIGURED") {
          friendly =
            "The Bechedaw Assistant isn't connected on this server yet. An administrator needs to add a Gemini API key, then I'll be able to search listings for you.";
        } else if (error.code === "AI_RATE_LIMITED") {
          friendly = "You've sent a lot of messages in a short time. Please wait a couple of minutes and try again.";
        } else if (error.code === "AI_BUSY" || error.code === "AI_PROVIDER_ERROR") {
          friendly =
            "The assistant is taking a short break. You can keep browsing listings in the meantime — I'll be back shortly.";
        }
      }
      setMessages((prev) => [
        ...prev,
        { id: newId(), role: "assistant", content: friendly, error: true },
      ]);
    } finally {
      setSending(false);
    }
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    sendMessage(input);
  };

  const resetChat = () => {
    setMessages([WELCOME]);
    setInput("");
    inputRef.current?.focus();
  };

  return (
    <>
      <button
        ref={launcherRef}
        type="button"
        onClick={() => {
          setOpen((value) => !value);
          checkHealth();
        }}
        aria-label={open ? "Close Bechedaw Assistant" : "Open Bechedaw Assistant"}
        aria-expanded={open}
        className={cn(
          "fixed right-4 bottom-4 z-[70] inline-flex size-14 items-center justify-center rounded-full bg-forest text-marigold shadow-[0_16px_40px_-14px_rgba(15,59,44,0.75)] transition hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:right-6 sm:bottom-6 dark:bg-primary dark:text-primary-foreground",
          open && "scale-0 opacity-0 pointer-events-none",
        )}
      >
        <MessageCircle className="size-6" aria-hidden="true" />
        <span className="absolute -top-0.5 -right-0.5 size-3.5 rounded-full bg-marigold ring-2 ring-background" />
      </button>

      {open && (
        <section
          role="dialog"
          aria-label="Bechedaw Assistant"
          aria-modal="false"
          className="fixed right-3 bottom-3 z-[75] flex h-[min(36rem,calc(100dvh-1.5rem))] w-[min(26rem,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-3xl border border-border bg-card text-card-foreground shadow-[0_30px_80px_-30px_rgba(6,25,18,0.65)] sm:right-6 sm:bottom-6"
        >
          <header className="relative flex items-center gap-3 bg-forest px-4 py-3.5 text-[#f4f6ef] dark:bg-forest-2">
            <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-2xl bg-marigold text-[#1d1403]">
              <Bot className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-1.5 font-heading text-base leading-tight font-semibold">
                Bechedaw Assistant
                <Sparkles className="size-3.5 text-marigold" aria-hidden="true" />
              </p>
              <p className="text-xs text-[#c3d5ca]">
                Finds real, approved listings in the marketplace
              </p>
            </div>
            <button
              type="button"
              onClick={resetChat}
              aria-label="Start a new conversation"
              title="New conversation"
              className="inline-flex size-8 items-center justify-center rounded-full text-[#d5e3d9] transition hover:bg-white/10 hover:text-white"
            >
              <RotateCcw className="size-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                launcherRef.current?.focus();
              }}
              aria-label="Close assistant"
              className="inline-flex size-8 items-center justify-center rounded-full text-[#d5e3d9] transition hover:bg-white/10 hover:text-white"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </header>

          {configured === false && (
            <div className="border-b border-amber-600/20 bg-amber-500/12 px-4 py-2.5 text-xs leading-relaxed text-amber-900 dark:text-amber-200">
              The assistant isn&apos;t connected to Gemini on this server yet. You can still try
              asking, or browse listings directly.
            </div>
          )}

          <div
            ref={scrollRef}
            className="dot-grid flex-1 space-y-4 overflow-y-auto bg-background/60 px-4 py-4"
            aria-live="polite"
          >
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  "flex flex-col gap-2",
                  message.role === "user" ? "items-end" : "items-start",
                )}
              >
                <div
                  className={cn(
                    "max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap",
                    message.role === "user"
                      ? "rounded-br-sm bg-primary text-primary-foreground"
                      : message.error
                        ? "rounded-bl-sm border border-amber-600/25 bg-amber-500/10 text-foreground"
                        : "rounded-bl-sm border border-border bg-card text-card-foreground shadow-sm",
                  )}
                >
                  {message.role === "assistant" ? renderInline(message.content) : message.content}
                </div>

                {message.listings && message.listings.length > 0 && (
                  <ul className="grid w-full gap-2">
                    {message.listings.map((listing) => (
                      <li key={listing.id}>
                        <Link
                          href={`/listings/${listing.id}`}
                          onClick={() => setOpen(false)}
                          className="flex items-center gap-3 rounded-xl border border-border bg-card p-2.5 transition hover:border-primary/40 hover:bg-accent/50"
                        >
                          <span className="size-14 shrink-0 overflow-hidden rounded-lg bg-secondary">
                            {listing.image ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={listing.image}
                                alt={listing.title}
                                className="size-full object-cover"
                                loading="lazy"
                              />
                            ) : null}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-semibold text-foreground">
                              {listing.title}
                            </span>
                            <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                              {[listing.category, listing.condition, listing.location]
                                .filter(Boolean)
                                .join(" · ")}
                            </span>
                            <span className="mt-1 block font-heading text-sm font-semibold text-primary">
                              {money(listing.price)}
                            </span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}

            {messages.length === 1 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => sendMessage(suggestion)}
                    disabled={sending}
                    className="rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground transition hover:border-primary/40 hover:bg-accent disabled:opacity-50"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}

            {sending && (
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span className="inline-flex size-7 items-center justify-center rounded-full border border-border bg-card">
                  <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                </span>
                Searching Bechedaw listings…
              </div>
            )}
          </div>

          <form onSubmit={onSubmit} className="border-t border-border bg-card p-3">
            <div className="flex items-end gap-2">
              <label htmlFor="assistant-input" className="sr-only">
                Message the Bechedaw Assistant
              </label>
              <textarea
                id="assistant-input"
                ref={inputRef}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    sendMessage(input);
                  }
                }}
                rows={1}
                maxLength={600}
                placeholder="e.g. Headphones under 5,000 BDT"
                className="max-h-28 min-h-10 flex-1 resize-none rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/80 focus:border-primary focus:ring-2 focus:ring-ring/25 focus:outline-none"
              />
              <button
                type="submit"
                disabled={sending || !input.trim()}
                aria-label="Send message"
                className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-forest text-marigold transition hover:bg-forest-2 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-primary dark:text-primary-foreground"
              >
                {sending ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                ) : (
                  <ArrowUp className="size-4" aria-hidden="true" />
                )}
              </button>
            </div>
            <p className="mt-2 text-center text-[0.68rem] text-muted-foreground">
              Answers are grounded in live listings. Double-check details before paying.
            </p>
          </form>
        </section>
      )}
    </>
  );
}
