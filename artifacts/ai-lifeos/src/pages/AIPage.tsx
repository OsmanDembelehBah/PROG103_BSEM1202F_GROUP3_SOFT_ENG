import { AppLayout } from "@/components/layout/AppLayout";

export default function AIPage() {
  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">AI Assistant</h1>
          <p className="text-muted-foreground">Your personal intelligence orchestrator.</p>
        </div>
        <div className="h-[70vh] rounded-xl border border-white/10 glass-card flex items-center justify-center">
          <p className="text-muted-foreground">AI Chat Interface coming soon...</p>
        </div>
      </div>
    </AppLayout>
  );
}