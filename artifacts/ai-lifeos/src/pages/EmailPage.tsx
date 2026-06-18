import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Wand2, Copy, RotateCcw, Send, Loader2, Mail, CheckCheck } from "lucide-react";

const TEMPLATES = [
  { id: "professional", label: "Professional", prompt: "Write a professional business email", subject: "Business Inquiry", body: "" },
  { id: "followup", label: "Follow-up", prompt: "Write a polite follow-up email", subject: "Following Up", body: "" },
  { id: "introduction", label: "Introduction", prompt: "Write a compelling introduction email", subject: "Introduction", body: "" },
  { id: "thankyou", label: "Thank You", prompt: "Write a heartfelt thank you email", subject: "Thank You", body: "" },
  { id: "apology", label: "Apology", prompt: "Write a sincere apology email", subject: "My Apologies", body: "" },
  { id: "request", label: "Request", prompt: "Write a polite request email", subject: "Request", body: "" },
];

export default function EmailPage() {
  const [to, setTo] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [context, setContext] = useState("");
  const [activeTemplate, setActiveTemplate] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [copied, setCopied] = useState(false);

  async function generateEmail(templatePrompt?: string) {
    setGenerating(true);
    const prompt = templatePrompt
      ? `${templatePrompt}. Context: ${context || "general professional context"}. Make it concise, warm, and effective. Output only the email body, no subject line.`
      : `Help improve and rewrite this email: "${body}". Context: ${context || "professional"}. Output only the improved email body.`;

    try {
      const resp = await fetch("/api/gemini/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "Email Draft" }),
      });
      const conv = await resp.json();
      const msgResp = await fetch(`/api/gemini/conversations/${conv.id}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: prompt }),
      });
      if (!msgResp.body) return;

      let generated = "";
      const reader = msgResp.body.getReader();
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
            try { const json = JSON.parse(part.slice(6)); if (json.content) generated += json.content; } catch {}
          }
        }
      }
      setBody(generated.trim());
    } catch (err) {
      console.error(err);
    } finally {
      setGenerating(false);
    }
  }

  function pickTemplate(t: typeof TEMPLATES[0]) {
    setActiveTemplate(t.id);
    setSubject(t.subject);
    setBody("");
    generateEmail(t.prompt);
  }

  async function copyToClipboard() {
    await navigator.clipboard.writeText(`To: ${to}\nSubject: ${subject}\n\n${body}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Email Assistant</h1>
          <p className="text-muted-foreground">Draft and polish emails with AI assistance.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Compose area */}
          <div className="lg:col-span-2 space-y-4">
            <Card className="border-white/10 bg-white/5">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2"><Mail className="h-4 w-4 text-primary" /> Compose</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Input placeholder="To" value={to} onChange={(e) => setTo(e.target.value)} className="bg-white/5 border-white/10" />
                <Input placeholder="Subject" value={subject} onChange={(e) => setSubject(e.target.value)} className="bg-white/5 border-white/10" />
                <div className="relative">
                  <Textarea
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    placeholder="Start typing your email, or use a template and let AI draft it for you…"
                    className="min-h-[280px] bg-white/5 border-white/10 resize-none"
                  />
                  {generating && (
                    <div className="absolute inset-0 bg-slate-900/60 rounded-md flex items-center justify-center">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Loader2 className="h-4 w-4 animate-spin text-primary" />
                        AI is writing your email…
                      </div>
                    </div>
                  )}
                </div>

                {/* Context for AI */}
                <Input
                  value={context}
                  onChange={(e) => setContext(e.target.value)}
                  placeholder="Context for AI (e.g. 'following up after a job interview at Google')"
                  className="bg-white/5 border-white/10 text-sm"
                />

                <div className="flex gap-2 flex-wrap">
                  <Button className="gap-2 flex-1" onClick={() => generateEmail()} disabled={generating}>
                    <Wand2 className="h-4 w-4" /> {body ? "Improve with AI" : "Generate with AI"}
                  </Button>
                  <Button variant="outline" className="border-white/10 gap-2" onClick={() => { setBody(""); setSubject(""); setTo(""); setActiveTemplate(null); }}>
                    <RotateCcw className="h-4 w-4" /> Clear
                  </Button>
                  <Button variant="outline" className="border-white/10 gap-2" onClick={copyToClipboard} disabled={!body}>
                    {copied ? <><CheckCheck className="h-4 w-4 text-green-400" /> Copied!</> : <><Copy className="h-4 w-4" /> Copy</>}
                  </Button>
                  <Button className="gap-2 bg-green-600 hover:bg-green-500" disabled={!body || !to}>
                    <Send className="h-4 w-4" /> Send
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Templates sidebar */}
          <div className="space-y-4">
            <Card className="border-white/10 bg-white/5">
              <CardHeader className="pb-3"><CardTitle className="text-sm">Templates</CardTitle></CardHeader>
              <CardContent className="space-y-2">
                {TEMPLATES.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => pickTemplate(t)}
                    disabled={generating}
                    className={cn(
                      "w-full text-left px-3 py-2.5 rounded-lg border text-sm transition-colors",
                      activeTemplate === t.id
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-white/10 bg-white/5 hover:bg-white/10 text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {t.label}
                  </button>
                ))}
              </CardContent>
            </Card>

            <Card className="border-white/10 bg-white/5">
              <CardHeader className="pb-3"><CardTitle className="text-sm">AI Actions</CardTitle></CardHeader>
              <CardContent className="space-y-2">
                {[
                  { label: "Make it shorter", prompt: "Rewrite this email to be shorter and more concise while keeping the key points: " },
                  { label: "Make it formal", prompt: "Rewrite this email in a more formal, professional tone: " },
                  { label: "Make it friendly", prompt: "Rewrite this email in a warmer, friendlier tone: " },
                  { label: "Fix grammar", prompt: "Fix any grammar and spelling errors in this email: " },
                ].map((action) => (
                  <button
                    key={action.label}
                    onClick={() => { if (body) generateEmail(action.prompt + body); }}
                    disabled={generating || !body}
                    className="w-full text-left px-3 py-2.5 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 text-sm text-muted-foreground hover:text-foreground transition-colors disabled:opacity-40"
                  >
                    {action.label}
                  </button>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}