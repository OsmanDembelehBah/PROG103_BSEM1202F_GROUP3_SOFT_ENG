import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useUser, UserButton } from "@clerk/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { User, Bell, Shield, Palette, Save, Loader2, CheckCircle2 } from "lucide-react";

export default function ProfilePage() {
  const { user, isLoaded } = useUser();
  const [saved, setSaved] = useState(false);
  const [notifications, setNotifications] = useState({ email: true, tasks: true, health: false, finance: true });
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  function handleSave() {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <AppLayout>
      <div className="space-y-6 max-w-3xl">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Profile & Settings</h1>
          <p className="text-muted-foreground">Manage your account and preferences.</p>
        </div>

        {/* Account */}
        <Card className="border-white/10 bg-white/5">
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2"><User className="h-4 w-4 text-primary" /> Account</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {!isLoaded ? (
              <div className="flex justify-center py-6"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
            ) : (
              <>
                <div className="flex items-center gap-4">
                  <div className="flex items-center justify-center w-16 h-16 rounded-full bg-primary/20 text-primary text-xl font-bold shrink-0">
                    {user?.firstName?.[0] ?? user?.emailAddresses?.[0]?.emailAddress?.[0]?.toUpperCase() ?? "U"}
                  </div>
                  <div>
                    <p className="font-semibold text-lg">{user?.fullName ?? "User"}</p>
                    <p className="text-sm text-muted-foreground">{user?.primaryEmailAddress?.emailAddress}</p>
                    <Badge className="mt-1 text-xs bg-primary/20 text-primary border-primary/30">Active</Badge>
                  </div>
                  <div className="ml-auto">
                    <UserButton />
                  </div>
                </div>
                <Separator className="bg-white/10" />
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-muted-foreground mb-1.5 block">First Name</label>
                    <Input defaultValue={user?.firstName ?? ""} className="bg-white/5 border-white/10" readOnly />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1.5 block">Last Name</label>
                    <Input defaultValue={user?.lastName ?? ""} className="bg-white/5 border-white/10" readOnly />
                  </div>
                  <div className="col-span-2">
                    <label className="text-xs text-muted-foreground mb-1.5 block">Email</label>
                    <Input defaultValue={user?.primaryEmailAddress?.emailAddress ?? ""} className="bg-white/5 border-white/10" readOnly />
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">To update your name or email, use the account button above.</p>
              </>
            )}
          </CardContent>
        </Card>

        {/* Notifications */}
        <Card className="border-white/10 bg-white/5">
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2"><Bell className="h-4 w-4 text-primary" /> Notifications</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {[
              { key: "email" as const, label: "Email Notifications", desc: "Receive updates via email" },
              { key: "tasks" as const, label: "Task Reminders", desc: "Get reminded of upcoming due dates" },
              { key: "health" as const, label: "Health Reminders", desc: "Daily health logging prompts" },
              { key: "finance" as const, label: "Budget Alerts", desc: "Alerts when spending limits are near" },
            ].map((item) => (
              <div key={item.key} className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">{item.label}</p>
                  <p className="text-xs text-muted-foreground">{item.desc}</p>
                </div>
                <Switch
                  checked={notifications[item.key]}
                  onCheckedChange={(v) => setNotifications(p => ({ ...p, [item.key]: v }))}
                />
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Appearance */}
        <Card className="border-white/10 bg-white/5">
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2"><Palette className="h-4 w-4 text-primary" /> Appearance</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm font-medium mb-3">Theme</p>
              <div className="flex gap-3">
                {(["dark", "light"] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setTheme(t)}
                    className={`flex-1 py-3 rounded-xl border text-sm font-medium transition-colors capitalize ${
                      theme === t ? "border-primary bg-primary/10 text-primary" : "border-white/10 bg-white/5 text-muted-foreground hover:bg-white/10"
                    }`}
                  >
                    {t === "dark" ? "Dark Mode" : "Light Mode"}
                  </button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Security */}
        <Card className="border-white/10 bg-white/5">
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2"><Shield className="h-4 w-4 text-primary" /> Security</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between py-2">
              <div>
                <p className="text-sm font-medium">Authentication Provider</p>
                <p className="text-xs text-muted-foreground">Managed by Clerk</p>
              </div>
              <Badge className="bg-green-500/20 text-green-400 border-green-500/30 border">Secure</Badge>
            </div>
            <div className="flex items-center justify-between py-2">
              <div>
                <p className="text-sm font-medium">Two-Factor Authentication</p>
                <p className="text-xs text-muted-foreground">Manage via Clerk account settings</p>
              </div>
              <Button size="sm" variant="outline" className="border-white/10 text-xs" onClick={() => window.open("https://accounts.clerk.com", "_blank")}>
                Configure
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button onClick={handleSave} className="gap-2 min-w-32">
            {saved ? <><CheckCircle2 className="h-4 w-4" /> Saved!</> : <><Save className="h-4 w-4" /> Save Preferences</>}
          </Button>
        </div>
      </div>
    </AppLayout>
  );
}