import { AppLayout } from "@/components/layout/AppLayout";

export default function ProfilePage() {
  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Profile & Settings</h1>
          <p className="text-muted-foreground">Manage your account and preferences.</p>
        </div>
        <div className="h-[70vh] rounded-xl border border-white/10 glass-card flex items-center justify-center">
          <p className="text-muted-foreground">Profile Settings coming soon...</p>
        </div>
      </div>
    </AppLayout>
  );
}