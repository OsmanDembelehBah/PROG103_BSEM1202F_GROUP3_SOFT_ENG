import { AppLayout } from "@/components/layout/AppLayout";

export default function TasksPage() {
  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Tasks</h1>
          <p className="text-muted-foreground">Manage your priorities and projects.</p>
        </div>
        <div className="h-[70vh] rounded-xl border border-white/10 glass-card flex items-center justify-center">
          <p className="text-muted-foreground">Task Management coming soon...</p>
        </div>
      </div>
    </AppLayout>
  );
}