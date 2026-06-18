import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import {
  useListLearningRecords, useCreateLearningRecord, useUpdateLearningRecord, useDeleteLearningRecord,
  getListLearningRecordsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Trash2, Pencil, BookOpen, Loader2, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";

type LearningRecord = { id: number; title: string; type: string; status: string; progress: number; totalUnits?: number | null; completedUnits?: number | null; notes?: string | null; dueDate?: string | null };

const STATUS_COLORS: Record<string, string> = {
  completed: "bg-green-500/20 text-green-400 border-green-500/30",
  "in-progress": "bg-blue-500/20 text-blue-400 border-blue-500/30",
  "not-started": "bg-slate-500/20 text-slate-400 border-slate-500/30",
};
const TYPE_ICONS: Record<string, string> = { course: "📚", book: "📖", video: "🎬", podcast: "🎧", article: "📝" };
const EMPTY_FORM = { title: "", type: "course", status: "not-started", progress: "0", totalUnits: "", completedUnits: "", notes: "", dueDate: "" };

export default function LearningPage() {
  const qc = useQueryClient();
  const [showDialog, setShowDialog] = useState(false);
  const [editRecord, setEditRecord] = useState<LearningRecord | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const { data: records = [], isLoading } = useListLearningRecords();
  const createRecord = useCreateLearningRecord({ mutation: { onSuccess: () => { qc.invalidateQueries({ queryKey: getListLearningRecordsQueryKey() }); setShowDialog(false); } } });
  const updateRecord = useUpdateLearningRecord({ mutation: { onSuccess: () => { qc.invalidateQueries({ queryKey: getListLearningRecordsQueryKey() }); setShowDialog(false); setEditRecord(null); } } });
  const deleteRecord = useDeleteLearningRecord({ mutation: { onSuccess: () => qc.invalidateQueries({ queryKey: getListLearningRecordsQueryKey() }) } });

  const typed = records as LearningRecord[];
  const completed = typed.filter(r => r.status === "completed").length;
  const inProgress = typed.filter(r => r.status === "in-progress").length;

  function openEdit(r: LearningRecord) {
    setForm({ title: r.title, type: r.type, status: r.status, progress: String(r.progress), totalUnits: String(r.totalUnits ?? ""), completedUnits: String(r.completedUnits ?? ""), notes: r.notes ?? "", dueDate: r.dueDate ?? "" });
    setEditRecord(r);
    setShowDialog(true);
  }

  function handleSave() {
    const data = { title: form.title, type: form.type, status: form.status, progress: parseInt(form.progress) || 0, totalUnits: form.totalUnits ? parseInt(form.totalUnits) : undefined, completedUnits: form.completedUnits ? parseInt(form.completedUnits) : undefined, notes: form.notes || undefined, dueDate: form.dueDate || undefined };
    if (editRecord) updateRecord.mutate({ id: editRecord.id, data });
    else createRecord.mutate({ data });
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Learning Assistant</h1>
            <p className="text-muted-foreground">Track courses, books, and study progress.</p>
          </div>
          <Button onClick={() => { setForm(EMPTY_FORM); setEditRecord(null); setShowDialog(true); }} className="gap-2">
            <Plus className="h-4 w-4" /> Add Learning
          </Button>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-3 gap-4">
          <Card className="border-white/10 bg-white/5"><CardContent className="pt-5"><div className="text-2xl font-bold">{typed.length}</div><div className="text-sm text-muted-foreground mt-1">Total Items</div></CardContent></Card>
          <Card className="border-white/10 bg-white/5"><CardContent className="pt-5"><div className="text-2xl font-bold text-blue-400">{inProgress}</div><div className="text-sm text-muted-foreground mt-1">In Progress</div></CardContent></Card>
          <Card className="border-white/10 bg-white/5"><CardContent className="pt-5"><div className="text-2xl font-bold text-green-400">{completed}</div><div className="text-sm text-muted-foreground mt-1">Completed</div></CardContent></Card>
        </div>

        {/* Records */}
        {isLoading ? (
          <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>
        ) : typed.length === 0 ? (
          <Card className="border-white/10 bg-white/5"><CardContent className="flex flex-col items-center justify-center py-16 gap-3">
            <BookOpen className="h-10 w-10 text-muted-foreground/40" />
            <p className="text-muted-foreground">No learning items yet. Add your first course or book.</p>
          </CardContent></Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {typed.map(r => (
              <Card key={r.id} className="border-white/10 bg-white/5 group">
                <CardContent className="pt-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-xl shrink-0">{TYPE_ICONS[r.type] ?? "📚"}</span>
                      <div className="min-w-0">
                        <p className="font-semibold truncate">{r.title}</p>
                        <div className="flex items-center gap-2 mt-1 flex-wrap">
                          <Badge variant="outline" className="text-xs border-white/20 text-muted-foreground capitalize">{r.type}</Badge>
                          <Badge className={cn("text-xs border capitalize", STATUS_COLORS[r.status])}>{r.status}</Badge>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 shrink-0 ml-2">
                      <Button size="icon" variant="ghost" className="h-7 w-7 hover:text-primary" onClick={() => openEdit(r)}><Pencil className="h-3.5 w-3.5" /></Button>
                      <Button size="icon" variant="ghost" className="h-7 w-7 hover:text-red-400" onClick={() => deleteRecord.mutate({ id: r.id })}><Trash2 className="h-3.5 w-3.5" /></Button>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>Progress</span>
                      <span className="font-medium text-foreground">{r.progress}%{r.completedUnits != null && r.totalUnits != null ? ` (${r.completedUnits}/${r.totalUnits})` : ""}</span>
                    </div>
                    <Progress value={r.progress} className="h-2" />
                  </div>
                  {r.dueDate && <p className="text-xs text-muted-foreground mt-2">Due: {r.dueDate}</p>}
                  {r.notes && <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{r.notes}</p>}
                  {r.status === "completed" && <div className="flex items-center gap-1 mt-2 text-xs text-yellow-400"><Trophy className="h-3 w-3" /> Completed</div>}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Dialog open={showDialog} onOpenChange={(o) => { setShowDialog(o); if (!o) setEditRecord(null); }}>
        <DialogContent className="bg-slate-900 border-white/10">
          <DialogHeader><DialogTitle>{editRecord ? "Edit Learning Item" : "Add Learning Item"}</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <Input placeholder="Title" value={form.title} onChange={(e) => setForm(p => ({ ...p, title: e.target.value }))} className="bg-white/5 border-white/10" />
            <div className="grid grid-cols-2 gap-3">
              <Select value={form.type} onValueChange={(v) => setForm(p => ({ ...p, type: v }))}>
                <SelectTrigger className="bg-white/5 border-white/10"><SelectValue placeholder="Type" /></SelectTrigger>
                <SelectContent className="bg-slate-900 border-white/10"><SelectItem value="course">Course</SelectItem><SelectItem value="book">Book</SelectItem><SelectItem value="video">Video</SelectItem><SelectItem value="podcast">Podcast</SelectItem><SelectItem value="article">Article</SelectItem></SelectContent>
              </Select>
              <Select value={form.status} onValueChange={(v) => setForm(p => ({ ...p, status: v }))}>
                <SelectTrigger className="bg-white/5 border-white/10"><SelectValue placeholder="Status" /></SelectTrigger>
                <SelectContent className="bg-slate-900 border-white/10"><SelectItem value="not-started">Not Started</SelectItem><SelectItem value="in-progress">In Progress</SelectItem><SelectItem value="completed">Completed</SelectItem></SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div><label className="text-xs text-muted-foreground mb-1 block">Progress %</label><Input type="number" min="0" max="100" value={form.progress} onChange={(e) => setForm(p => ({ ...p, progress: e.target.value }))} className="bg-white/5 border-white/10" /></div>
              <div><label className="text-xs text-muted-foreground mb-1 block">Total Units</label><Input type="number" value={form.totalUnits} onChange={(e) => setForm(p => ({ ...p, totalUnits: e.target.value }))} className="bg-white/5 border-white/10" /></div>
              <div><label className="text-xs text-muted-foreground mb-1 block">Completed</label><Input type="number" value={form.completedUnits} onChange={(e) => setForm(p => ({ ...p, completedUnits: e.target.value }))} className="bg-white/5 border-white/10" /></div>
            </div>
            <Input type="date" value={form.dueDate} onChange={(e) => setForm(p => ({ ...p, dueDate: e.target.value }))} className="bg-white/5 border-white/10" placeholder="Due date" />
            <Textarea placeholder="Notes (optional)" value={form.notes} onChange={(e) => setForm(p => ({ ...p, notes: e.target.value }))} className="bg-white/5 border-white/10 resize-none" rows={2} />
          </div>
          <DialogFooter>
            <Button variant="outline" className="border-white/10" onClick={() => setShowDialog(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={!form.title || createRecord.isPending || updateRecord.isPending}>
              {(createRecord.isPending || updateRecord.isPending) ? <Loader2 className="h-4 w-4 animate-spin" /> : editRecord ? "Save Changes" : "Add Item"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}