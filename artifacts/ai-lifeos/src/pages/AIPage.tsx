import { useState, useRef, useEffect } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import {
  useListGeminiConversations,
  useCreateGeminiConversation,
  useDeleteGeminiConversation,
  useListGeminiMessages,
  getListGeminiConversationsQueryKey,
  getListGeminiMessagesQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { Plus, Trash2, Send, Bot, User, Loader2, Sparkles } from "lucide-react";

const SUGGESTED_PROMPTS = [
  "Summarize what I need to do today",
  "Help me write a professional email",
  "Create a weekly study plan",
  "Give me productivity tips",
  "Help me track my fitness goals",
  "Suggest ways to save money",
];

export default function AIPage() {
  const qc = useQueryClient();
  const [activeConvId, setActiveConvId] = useState<number | null>(null);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [streamingContent, setStreamingContent] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: conversations = [], isLoading: convsLoading } = useListGeminiConversations();
  const { data: messages = [], isLoading: msgsLoading } = useListGeminiMessages(
    activeConvId ?? 0,
    { query: { enabled: !!activeConvId, queryKey: getListGeminiMessagesQueryKey(activeConvId ?? 0) } }
  );

  const createConv = useCreateGeminiConversation({
    mutation: { onSuccess: () => qc.invalidateQueries({ queryKey: getListGeminiConversationsQueryKey() }) },
  });
  const deleteConv = useDeleteGeminiConversation({
    mutation: {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getListGeminiConversationsQueryKey() });
        setActiveConvId(null);
      },
    },
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamingContent]);

  async function sendMessage(content: string) {
    if (!content.trim() || streaming) return;
    setInput("");

    let convId = activeConvId;
    if (!convId) {
      const conv = await new Promise<{ id: number }>((resolve, reject) => {
        createConv.mutate({ data: { title: content.slice(0, 50) } }, { onSuccess: resolve, onError: reject });
      });
      convId = conv.id;
      setActiveConvId(convId);
    }

    setStreaming(true);
    setStreamingContent("");

    try {
      const resp = await fetch(`/api/gemini/conversations/${convId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });
      if (!resp.ok || !resp.body) throw new Error("Request failed");

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buf = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        const parts = buf.split("\n\n");
        buf = parts.pop() ?? "";
        for (const part of parts) {
          if (part.startsWith("data: ")) {
            try {
              const json = JSON.parse(part.slice(6));
              if (json.content) setStreamingContent((p) => p + json.content);
            } catch {}
          }
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setStreaming(false);
      setStreamingContent("");
      if (convId) {
        qc.invalidateQueries({ queryKey: getListGeminiMessagesQueryKey(convId) });
        qc.invalidateQueries({ queryKey: getListGeminiConversationsQueryKey() });
      }
    }
  }

  const typedMessages = messages as { id: number; role: string; content: string }[];
  const displayMessages = [
    ...typedMessages,
    ...(streaming ? [{ id: -1, role: "assistant", content: streamingContent || "…" }] : []),
  ];

  return (
    <AppLayout>
      <div className="flex h-[calc(100vh-5rem)] gap-0 -m-6 overflow-hidden">
        {/* Sidebar */}
        <div className="w-60 shrink-0 border-r border-white/10 bg-slate-900/60 flex flex-col">
          <div className="p-3 border-b border-white/10">
            <Button className="w-full gap-2 text-sm" onClick={() => { setActiveConvId(null); setInput(""); }}>
              <Plus className="h-4 w-4" /> New Chat
            </Button>
          </div>
          <ScrollArea className="flex-1">
            <div className="p-2 space-y-1">
              {convsLoading ? (
                <div className="flex justify-center py-8"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>
              ) : (conversations as { id: number; title: string }[]).length === 0 ? (
                <p className="text-center text-xs text-muted-foreground py-8 px-3">Start a new conversation</p>
              ) : (
                (conversations as { id: number; title: string }[]).map((c) => (
                  <div
                    key={c.id}
                    className={cn(
                      "group flex items-center justify-between rounded-lg px-3 py-2 cursor-pointer transition-colors",
                      activeConvId === c.id ? "bg-primary/20 text-primary" : "hover:bg-white/5 text-muted-foreground hover:text-foreground"
                    )}
                    onClick={() => setActiveConvId(c.id)}
                  >
                    <span className="truncate flex-1 text-xs">{c.title}</span>
                    <button
                      className="opacity-0 group-hover:opacity-100 ml-1 p-0.5 hover:text-red-400"
                      onClick={(e) => { e.stopPropagation(); deleteConv.mutate({ id: c.id }); }}
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </ScrollArea>
        </div>

        {/* Chat area */}
        <div className="flex-1 flex flex-col min-w-0">
          <ScrollArea className="flex-1">
            <div className="p-6 space-y-4 max-w-3xl mx-auto w-full">
              {!activeConvId && !streaming ? (
                <div className="flex flex-col items-center justify-center min-h-[55vh] gap-6">
                  <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/20">
                    <Sparkles className="h-8 w-8 text-primary" />
                  </div>
                  <div className="text-center">
                    <h2 className="text-2xl font-bold mb-2">AI LifeOS Assistant</h2>
                    <p className="text-muted-foreground text-sm">Ask me anything about your life, tasks, goals, or schedule.</p>
                  </div>
                  <div className="grid grid-cols-2 gap-3 w-full max-w-xl">
                    {SUGGESTED_PROMPTS.map((p) => (
                      <button
                        key={p}
                        className="text-left p-3 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-xs text-muted-foreground hover:text-foreground transition-colors"
                        onClick={() => sendMessage(p)}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
              ) : msgsLoading ? (
                <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
              ) : (
                displayMessages.map((msg) => (
                  <div key={msg.id} className={cn("flex gap-3", msg.role === "user" ? "justify-end" : "justify-start")}>
                    {msg.role === "assistant" && (
                      <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/20 shrink-0 mt-1">
                        <Bot className="h-4 w-4 text-primary" />
                      </div>
                    )}
                    <div className={cn(
                      "max-w-[78%] rounded-2xl px-4 py-3 text-sm whitespace-pre-wrap leading-relaxed",
                      msg.role === "user" ? "bg-primary text-white rounded-br-sm" : "bg-white/10 text-foreground rounded-bl-sm"
                    )}>
                      {msg.content}
                      {msg.id === -1 && streaming && <span className="inline-block w-1.5 h-4 bg-primary ml-1 animate-pulse rounded-sm" />}
                    </div>
                    {msg.role === "user" && (
                      <div className="flex items-center justify-center w-8 h-8 rounded-full bg-slate-700 shrink-0 mt-1">
                        <User className="h-4 w-4" />
                      </div>
                    )}
                  </div>
                ))
              )}
              <div ref={messagesEndRef} />
            </div>
          </ScrollArea>

          <div className="p-4 border-t border-white/10 bg-slate-900/30">
            <div className="max-w-3xl mx-auto flex gap-3 items-end">
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(input); } }}
                placeholder="Ask anything… (Enter to send, Shift+Enter for newline)"
                className="min-h-[52px] max-h-40 resize-none bg-white/5 border-white/10 focus:border-primary"
                rows={1}
                disabled={streaming}
              />
              <Button size="icon" className="h-[52px] w-[52px] shrink-0" onClick={() => sendMessage(input)} disabled={!input.trim() || streaming}>
                {streaming ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}