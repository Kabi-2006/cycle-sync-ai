import { useEffect, useRef, useState, FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { Plus, Send, Trash2, Loader2, Heart } from "lucide-react";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

type Thread = {
  id: string;
  title: string;
  updated_at: string;
};

const FUNCTION_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/mood-chat`;

export default function Chat() {
  const { threadId } = useParams<{ threadId?: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [threads, setThreads] = useState<Thread[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [loadingThread, setLoadingThread] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Load threads
  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data, error } = await supabase
        .from("chat_threads")
        .select("id,title,updated_at")
        .order("updated_at", { ascending: false });
      if (error) {
        toast({ title: "Could not load chats", description: error.message, variant: "destructive" });
        return;
      }
      setThreads(data ?? []);
      if (!threadId && data && data.length > 0) {
        navigate(`/chat/${data[0].id}`, { replace: true });
      } else if (!threadId && (!data || data.length === 0)) {
        await createThread();
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  // Load messages for active thread
  useEffect(() => {
    if (!threadId || !user) return;
    setLoadingThread(true);
    (async () => {
      const { data, error } = await supabase
        .from("chat_messages")
        .select("id,role,content")
        .eq("thread_id", threadId)
        .order("created_at", { ascending: true });
      setLoadingThread(false);
      if (error) {
        toast({ title: "Could not load messages", description: error.message, variant: "destructive" });
        return;
      }
      setMessages((data ?? []) as ChatMessage[]);
      setTimeout(() => textareaRef.current?.focus(), 50);
    })();
  }, [threadId, user]);

  // Auto-scroll
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, sending]);

  const createThread = async () => {
    if (!user) return;
    const { data, error } = await supabase
      .from("chat_threads")
      .insert({ user_id: user.id, title: "New conversation" })
      .select("id,title,updated_at")
      .single();
    if (error || !data) {
      toast({ title: "Could not start chat", description: error?.message, variant: "destructive" });
      return;
    }
    setThreads((t) => [data, ...t]);
    setMessages([]);
    navigate(`/chat/${data.id}`);
  };

  const deleteThread = async (id: string) => {
    const { error } = await supabase.from("chat_threads").delete().eq("id", id);
    if (error) {
      toast({ title: "Delete failed", description: error.message, variant: "destructive" });
      return;
    }
    const remaining = threads.filter((t) => t.id !== id);
    setThreads(remaining);
    if (threadId === id) {
      if (remaining[0]) navigate(`/chat/${remaining[0].id}`, { replace: true });
      else await createThread();
    }
  };

  const sendMessage = async (e?: FormEvent) => {
    e?.preventDefault();
    const text = input.trim();
    if (!text || !threadId || !user || sending) return;

    const userMsg: ChatMessage = { id: crypto.randomUUID(), role: "user", content: text };
    const assistantId = crypto.randomUUID();
    const nextMessages = [...messages, userMsg];
    setMessages([...nextMessages, { id: assistantId, role: "assistant", content: "" }]);
    setInput("");
    setSending(true);

    // Persist user message
    await supabase.from("chat_messages").insert({
      thread_id: threadId,
      user_id: user.id,
      role: "user",
      content: text,
    });

    // Update thread title from first message
    if (messages.length === 0) {
      const title = text.slice(0, 60);
      await supabase.from("chat_threads").update({ title }).eq("id", threadId);
      setThreads((t) => t.map((th) => (th.id === threadId ? { ...th, title } : th)));
    }

    try {
      const res = await fetch(FUNCTION_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({
          messages: nextMessages.map(({ role, content }) => ({ role, content })),
        }),
      });

      if (!res.ok || !res.body) {
        const errData = await res.json().catch(() => ({ error: "Failed to reach companion" }));
        throw new Error(errData.error || "Request failed");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let assistantText = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith("data:")) continue;
          const data = trimmed.slice(5).trim();
          if (data === "[DONE]") continue;
          try {
            const json = JSON.parse(data);
            const delta = json.choices?.[0]?.delta?.content;
            if (typeof delta === "string") {
              assistantText += delta;
              setMessages((prev) =>
                prev.map((m) => (m.id === assistantId ? { ...m, content: assistantText } : m))
              );
            }
          } catch {
            // ignore parse errors on keep-alives
          }
        }
      }

      if (assistantText) {
        await supabase.from("chat_messages").insert({
          thread_id: threadId,
          user_id: user.id,
          role: "assistant",
          content: assistantText,
        });
        await supabase
          .from("chat_threads")
          .update({ updated_at: new Date().toISOString() })
          .eq("id", threadId);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Something went wrong";
      toast({ title: "Companion unavailable", description: msg, variant: "destructive" });
      setMessages((prev) => prev.filter((m) => m.id !== assistantId));
    } finally {
      setSending(false);
      setTimeout(() => textareaRef.current?.focus(), 50);
    }
  };

  return (
    <Layout>
      <div className="flex h-[calc(100vh-4rem)] md:h-screen">
        {/* Thread sidebar */}
        <aside className="hidden lg:flex w-72 flex-col border-r border-border bg-card/30">
          <div className="p-4 border-b border-border">
            <Button onClick={createThread} className="w-full gap-2" variant="soft">
              <Plus className="w-4 h-4" /> New conversation
            </Button>
          </div>
          <ScrollArea className="flex-1">
            <div className="p-2 space-y-1">
              {threads.map((t) => (
                <div
                  key={t.id}
                  className={cn(
                    "group flex items-center gap-2 rounded-lg px-3 py-2 text-sm cursor-pointer transition-colors",
                    t.id === threadId ? "bg-accent text-accent-foreground" : "hover:bg-accent/50"
                  )}
                  onClick={() => navigate(`/chat/${t.id}`)}
                >
                  <span className="flex-1 truncate">{t.title}</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteThread(t.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-opacity"
                    aria-label="Delete conversation"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              {threads.length === 0 && (
                <p className="text-xs text-muted-foreground px-3 py-2">No conversations yet.</p>
              )}
            </div>
          </ScrollArea>
        </aside>

        {/* Chat area */}
        <div className="flex-1 flex flex-col min-w-0">
          <header className="px-6 py-4 border-b border-border flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/80 to-phase-luteal flex items-center justify-center">
              <Heart className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-display font-semibold">Mood Companion</h1>
              <p className="text-xs text-muted-foreground">A gentle space to breathe. Not medical advice.</p>
            </div>
            <Button
              size="sm"
              variant="ghost"
              className="ml-auto lg:hidden"
              onClick={createThread}
            >
              <Plus className="w-4 h-4" />
            </Button>
          </header>

          <ScrollArea className="flex-1" ref={scrollRef as React.RefObject<HTMLDivElement>}>
            <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
              {loadingThread ? (
                <div className="flex justify-center py-12">
                  <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
                </div>
              ) : messages.length === 0 ? (
                <div className="text-center py-12 space-y-3">
                  <div className="text-4xl">🌸</div>
                  <h2 className="font-display text-xl">Hi, I'm here for you.</h2>
                  <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                    Share whatever is on your mind — a tough day, a swirl of feelings, or just a need to vent.
                    I'll listen and help you find a little calm.
                  </p>
                </div>
              ) : (
                messages.map((m) => (
                  <div
                    key={m.id}
                    className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}
                  >
                    {m.role === "assistant" ? (
                      <div className="max-w-[85%] text-foreground">
                        {m.content ? (
                          <div className="prose prose-sm dark:prose-invert max-w-none">
                            <ReactMarkdown>{m.content}</ReactMarkdown>
                          </div>
                        ) : (
                          <div className="flex gap-1 py-2">
                            <span className="w-2 h-2 rounded-full bg-muted-foreground/60 animate-bounce" />
                            <span className="w-2 h-2 rounded-full bg-muted-foreground/60 animate-bounce [animation-delay:120ms]" />
                            <span className="w-2 h-2 rounded-full bg-muted-foreground/60 animate-bounce [animation-delay:240ms]" />
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="max-w-[85%] rounded-2xl bg-primary text-primary-foreground px-4 py-2.5 whitespace-pre-wrap">
                        {m.content}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </ScrollArea>

          <form
            onSubmit={sendMessage}
            className="border-t border-border bg-background/80 backdrop-blur p-3"
          >
            <div className="max-w-2xl mx-auto flex gap-2 items-end">
              <Textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage();
                  }
                }}
                placeholder="How are you feeling right now?"
                rows={1}
                className="resize-none min-h-[44px] max-h-40"
                disabled={sending || !threadId}
              />
              <Button
                type="submit"
                size="icon"
                disabled={sending || !input.trim() || !threadId}
                aria-label="Send"
              >
                {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              </Button>
            </div>
            <p className="text-[10px] text-muted-foreground text-center mt-2">
              If you are in crisis, please contact a local helpline or someone you trust.
            </p>
          </form>
        </div>
      </div>
    </Layout>
  );
}
