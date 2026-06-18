import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import {
  useListHealthRecords, useCreateHealthRecord,
  getListHealthRecordsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { Droplets, Moon, Smile, Zap, Footprints, Plus, Loader2 } from "lucide-react";

type HealthRecord = { id: number; date: string; waterIntake?: number | null; sleepHours?: number | null; mood?: string | null; exerciseMinutes?: number | null; steps?: number | null; notes?: string | null };

const MOOD_COLORS: Record<string, string> = {
  great: "bg-green-500/20 text-green-400 border-green-500/30",
  good: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  okay: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  bad: "bg-red-500/20 text-red-400 border-red-500/30",
};

const EMPTY_FORM = { date: new Date().toISOString().split("T")[0], waterIntake: "", sleepHours: "", mood: "good", exerciseMinutes: "", steps: "", notes: "" };

export default function HealthPage() {
  const qc = useQueryClient();
  const [showDialog, setShowDialog] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const { data: records = [], isLoading } = useListHealthRecords();
  const createRecord = useCreateHealthRecord({
    mutation: { onSuccess: () => { qc.invalidateQueries({ queryKey: getListHealthRecordsQueryKey() }); setShowDialog(false); setForm(EMPTY_FORM); } },
  });

  const typed = records as HealthRecord[];
  const latest = typed[0];
  const chartData = typed.slice().reverse().slice(-14).map(r => ({
    date: r.date?.slice(5) ?? "",
    sleep: r.sleepHours ?? 0,
    water: r.waterIntake ?? 0,
    exercise: r.exerciseMinutes ?? 0,
  }));

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Health & Wellness</h1>
            <p className="text-muted-foreground">Track your sleep, water, mood, and exercise.</p>
          </div>
          <Button onClick={() => setShowDialog(true)} className="gap-2"><Plus className="h-4 w-4" /> Log Today</Button>
        </div>

        {/* Today's stats */}
        {latest && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="border-white/10 bg-white/5">
              <CardContent className="pt-5">
                <div className="flex items-center gap-2 mb-3"><Droplets className="h-5 w-5 text-blue-400" /><span className="text-sm text-muted-foreground">Water</span></div>
                <div className="text-2xl font-bold mb-1">{latest.waterIntake ?? 0}<span className="text-sm font-normal text-muted-foreground ml-1">/ 8 glasses</span></div>
                <Progress value={((latest.waterIntake ?? 0) / 8) * 100} className="h-1.5 mt-2" />
              </CardContent>
            </Card>
            <Card className="border-white/10 bg-white/5">
              <CardContent className="pt-5">
                <div className="flex items-center gap-2 mb-3"><Moon className="h-5 w-5 text-indigo-400" /><span className="text-sm text-muted-foreground">Sleep</span></div>
                <div className="text-2xl font-bold mb-1">{latest.sleepHours ?? 0}<span className="text-sm font-normal text-muted-foreground ml-1">hours</span></div>
                <Progress value={((latest.sleepHours ?? 0) / 9) * 100} className="h-1.5 mt-2" />
              </CardContent>
            </Card>
            <Card className="border-white/10 bg-white/5">
              <CardContent className="pt-5">
                <div className="flex items-center gap-2 mb-3"><Zap className="h-5 w-5 text-yellow-400" /><span className="text-sm text-muted-foreground">Exercise</span></div>
                <div className="text-2xl font-bold mb-1">{latest.exerciseMinutes ?? 0}<span className="text-sm font-normal text-muted-foreground ml-1">min</span></div>
                <Progress value={((latest.exerciseMinutes ?? 0) / 60) * 100} className="h-1.5 mt-2" />
              </CardContent>
            </Card>
            <Card className="border-white/10 bg-white/5">
              <CardContent className="pt-5">
                <div className="flex items-center gap-2 mb-3"><Smile className="h-5 w-5 text-green-400" /><span className="text-sm text-muted-foreground">Mood</span></div>
                <Badge className={`text-sm mt-2 border capitalize ${MOOD_COLORS[latest.mood ?? "good"] ?? ""}`}>{latest.mood ?? "—"}</Badge>
                {latest.steps && <div className="mt-2 flex items-center gap-1 text-xs text-muted-foreground"><Footprints className="h-3 w-3" />{latest.steps.toLocaleString()} steps</div>}
              </CardContent>
            </Card>
          </div>
        )}

        {/* Chart */}
        {chartData.length > 1 && (
          <Card className="border-white/10 bg-white/5">
            <CardHeader><CardTitle className="text-sm">14-Day Trend</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="date" tick={{ fill: "#94a3b8", fontSize: 11 }} />
                  <YAxis tick={{ fill: "#94a3b8", fontSize: 11 }} />
                  <Tooltip contentStyle={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8 }} />
                  <Line type="monotone" dataKey="sleep" stroke="#818cf8" strokeWidth={2} dot={false} name="Sleep (h)" />
                  <Line type="monotone" dataKey="water" stroke="#38bdf8" strokeWidth={2} dot={false} name="Water (g)" />
                  <Line type="monotone" dataKey="exercise" stroke="#4ade80" strokeWidth={2} dot={false} name="Exercise (min)" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        {/* History */}
        <Card className="border-white/10 bg-white/5">
          <CardHeader><CardTitle className="text-sm">Health Log History</CardTitle></CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
            ) : typed.length === 0 ? (
              <p className="text-center text-muted-foreground text-sm py-8">No health records yet. Log your first entry above.</p>
            ) : (
              <div className="space-y-2">
                {typed.map(r => (
                  <div key={r.id} className="flex items-center justify-between py-3 border-b border-white/5 last:border-0 flex-wrap gap-3">
                    <div>
                      <p className="text-sm font-medium">{r.date}</p>
                      {r.notes && <p className="text-xs text-muted-foreground">{r.notes}</p>}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      {r.waterIntake != null && <span className="flex items-center gap-1"><Droplets className="h-3 w-3 text-blue-400" />{r.waterIntake}g</span>}
                      {r.sleepHours != null && <span className="flex items-center gap-1"><Moon className="h-3 w-3 text-indigo-400" />{r.sleepHours}h</span>}
                      {r.exerciseMinutes != null && <span className="flex items-center gap-1"><Zap className="h-3 w-3 text-yellow-400" />{r.exerciseMinutes}m</span>}
                      {r.steps != null && <span className="flex items-center gap-1"><Footprints className="h-3 w-3" />{r.steps.toLocaleString()}</span>}
                      {r.mood && <Badge className={`text-xs border capitalize ${MOOD_COLORS[r.mood] ?? ""}`}>{r.mood}</Badge>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="bg-slate-900 border-white/10">
          <DialogHeader><DialogTitle>Log Health Entry</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <Input type="date" value={form.date} onChange={(e) => setForm(p => ({ ...p, date: e.target.value }))} className="bg-white/5 border-white/10" />
            <div className="grid grid-cols-2 gap-3">
              <Input type="number" placeholder="Water (glasses)" value={form.waterIntake} onChange={(e) => setForm(p => ({ ...p, waterIntake: e.target.value }))} className="bg-white/5 border-white/10" />
              <Input type="number" placeholder="Sleep (hours)" value={form.sleepHours} onChange={(e) => setForm(p => ({ ...p, sleepHours: e.target.value }))} className="bg-white/5 border-white/10" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Input type="number" placeholder="Exercise (minutes)" value={form.exerciseMinutes} onChange={(e) => setForm(p => ({ ...p, exerciseMinutes: e.target.value }))} className="bg-white/5 border-white/10" />
              <Input type="number" placeholder="Steps" value={form.steps} onChange={(e) => setForm(p => ({ ...p, steps: e.target.value }))} className="bg-white/5 border-white/10" />
            </div>
            <Select value={form.mood} onValueChange={(v) => setForm(p => ({ ...p, mood: v }))}>
              <SelectTrigger className="bg-white/5 border-white/10"><SelectValue placeholder="Mood" /></SelectTrigger>
              <SelectContent className="bg-slate-900 border-white/10">
                <SelectItem value="great">Great</SelectItem><SelectItem value="good">Good</SelectItem><SelectItem value="okay">Okay</SelectItem><SelectItem value="bad">Bad</SelectItem>
              </SelectContent>
            </Select>
            <Input placeholder="Notes (optional)" value={form.notes} onChange={(e) => setForm(p => ({ ...p, notes: e.target.value }))} className="bg-white/5 border-white/10" />
          </div>
          <DialogFooter>
            <Button variant="outline" className="border-white/10" onClick={() => setShowDialog(false)}>Cancel</Button>
            <Button onClick={() => createRecord.mutate({ data: { date: form.date, waterIntake: form.waterIntake ? parseInt(form.waterIntake) : undefined, sleepHours: form.sleepHours ? parseFloat(form.sleepHours) : undefined, mood: form.mood || undefined, exerciseMinutes: form.exerciseMinutes ? parseInt(form.exerciseMinutes) : undefined, steps: form.steps ? parseInt(form.steps) : undefined, notes: form.notes || undefined } })} disabled={!form.date || createRecord.isPending}>
              {createRecord.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save Entry"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}