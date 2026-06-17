import { AppLayout } from "@/components/layout/AppLayout";

export default function HealthPage() {
  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Health & Wellness</h1>
          <p className="text-muted-foreground">Track your sleep, water, mood, and exercise.</p>
        </div>
        <div className="h-[70vh] rounded-xl border border-white/10 glass-card flex items-center justify-center">
          <p className="text-muted-foreground">Health Dashboard coming soon...</p>
        </div>
      </div>
    </AppLayout>
  );
}