import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import {
  useListTasks, useCreateTask, useUpdateTask, useDeleteTask,
  getListTasksQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { Plus, Trash2, Pencil, CheckCircle2, Circle, Loader2, Filter } from "lucide-react";

type Task = { id: number; title: string; description?: string | null; priority: string; category: string; status: string; dueDate?: string | null };

const PRIORITY_COLORS: Record<string, string> = {
  high: "bg-red-500/20 text-red-400 border-red-500/30",
  medium: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  low: "bg-green-500/20 text-green-400 border-green-500/30",
};

const STATUS_COLORS: Record<string, string> = {
  completed: "bg-green-500/20 text-green-400 border-green-500/30",
  "in-progress": "bg-blue-500/20 text-blue-400 border-blue-500/30",
  pending: "bg-slate-500/20 text-slate-400 border-slate-500/30",
};

const EMPTY_FORM = { title: "", description: "", priority: "medium", category: "work", status: "pending", dueDate: "" };

export default function TasksPage() {
  const qc = useQueryClient();
  const [filter, setFilter] = useState("all");
  const [showDialog, setShowDialog] = useState(false);
  const [editTask, setEditTask] = useState<Task | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const { data: tasks = [], isLoading } = useListTasks();
  const createTask = useCreateTask({ mutation: { onSuccess: () => { qc.invalidateQueries({ queryKey: getListTasksQueryKey() }); setShowDialog(false); } } });
  const updateTask = useUpdateTask({ mutation: { onSuccess: () => { qc.invalidateQueries({ queryKey: getListTasksQueryKey() }); setShowDialog(false); setEditTask(null); } } });
  const deleteTask = useDeleteTask({ mutation: { onSuccess: () => qc.invalidateQueries({ queryKey: getListTasksQueryKey() }) } });

  const typedTasks = tasks as Task[];
  const filtered = filter === "all" ? typedTasks : typedTasks.filter((t) => t.status === filter);
  const counts = { all: typedTasks.length, pending: typedTasks.filter(t => t.status === "pending").length, "in-progress": typedTasks.filter(t => t.status === "in-progress").length, completed: typedTasks.filter(t => t.status === "completed").length };

  function openNew() { setForm(EMPTY_FORM); setEditTask(null); setShowDialog(true); }
  function openEdit(t: Task) { setForm({ title: t.title, description: t.description ?? "", priority: t.priority, category: t.category, status: t.status, dueDate: t.dueDate ?? "" }); setEditTask(t); setShowDialog(true); }

  function handleSave() {
    const data = { title: form.title, description: form.description || undefined, priority: form.priority, category: form.category, status: form.status, dueDate: form.dueDate || undefined };
    if (editTask) { updateTask.mutate({ id: editTask.id, data }); }
    else { createTask.mutate({ data }); }
  }

  function toggleComplete(t: Task) {
    updateTask.mutate({ id: t.id, data: { status: t.status === "completed" ? "pending" : "completed" } });
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Tasks</h1>
            <p className="text-muted-foreground">Manage your priorities and projects.</p>
          </div>
          <Button onClick={openNew} className="gap-2"><Plus className="h-4 w-4" /> Add Task</Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-4">
          {(["all", "pending", "in-progress", "completed"] as const).map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={cn("p-4 rounded-xl border text-left transition-colors", filter === s ? "border-primary bg-primary/10" : "border-white/10 bg-white/5 hover:bg-white/10")}
            >
              <div className="text-2xl font-bold">{counts[s]}</div>
              <div className="text-xs text-muted-foreground capitalize mt-1">{s === "all" ? "Total" : s}</div>
            </button>
          ))}
        </div>

        {/* Task list */}
        {isLoading ? (
          <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>
        ) : filtered.length === 0 ? (
          <Card className="border-white/10 bg-white/5"><CardContent className="flex flex-col items-center justify-center py-16 gap-3">
            <Filter className="h-10 w-10 text-muted-foreground/40" />
            <p className="text-muted-foreground">No tasks found. Add one above.</p>
          </CardContent></Card>
        ) : (
          <div className="space-y-2">
            {filtered.map((t) => (
              <Card key={t.id} className={cn("border-white/10 bg-white/5 transition-opacity", t.status === "completed" && "opacity-60")}>
                <CardContent className="flex items-center gap-4 py-4">
                  <button onClick={() => toggleComplete(t)} className="shrink-0 text-muted-foreground hover:text-primary transition-colors">
                    {t.status === "completed" ? <CheckCircle2 className="h-5 w-5 text-green-500" /> : <Circle className="h-5 w-5" />}
                  </button>
                  <div className="flex-1 min-w-0">
                    <p className={cn("font-medium truncate", t.status === "completed" && "line-through text-muted-foreground")}>{t.title}</p>
                    {t.description && <p className="text-xs text-muted-foreground mt-0.5 truncate">{t.description}</p>}
                    {t.dueDate && <p className="text-xs text-muted-foreground mt-1">Due: {t.dueDate}</p>}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Badge className={cn("text-xs border", PRIORITY_COLORS[t.priority])}>{t.priority}</Badge>
                    <Badge className={cn("text-xs border", STATUS_COLORS[t.status])}>{t.status}</Badge>
                    <Badge variant="outline" className="text-xs border-white/20 text-muted-foreground">{t.category}</Badge>
                    <Button size="icon" variant="ghost" className="h-7 w-7 hover:text-primary" onClick={() => openEdit(t)}><Pencil className="h-3.5 w-3.5" /></Button>
                    <Button size="icon" variant="ghost" className="h-7 w-7 hover:text-red-400" onClick={() => deleteTask.mutate({ id: t.id })}><Trash2 className="h-3.5 w-3.5" /></Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Dialog open={showDialog} onOpenChange={(o) => { setShowDialog(o); if (!o) setEditTask(null); }}>
        <DialogContent className="bg-slate-900 border-white/10">
          <DialogHeader><DialogTitle>{editTask ? "Edit Task" : "New Task"}</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div><Input placeholder="Task title" value={form.title} onChange={(e) => setForm(p => ({ ...p, title: e.target.value }))} className="bg-white/5 border-white/10" /></div>
            <div><Input placeholder="Description (optional)" value={form.description} onChange={(e) => setForm(p => ({ ...p, description: e.target.value }))} className="bg-white/5 border-white/10" /></div>
            <div className="grid grid-cols-2 gap-3">
              <Select value={form.priority} onValueChange={(v) => setForm(p => ({ ...p, priority: v }))}>
                <SelectTrigger className="bg-white/5 border-white/10"><SelectValue placeholder="Priority" /></SelectTrigger>
                <SelectContent className="bg-slate-900 border-white/10"><SelectItem value="low">Low</SelectItem><SelectItem value="medium">Medium</SelectItem><SelectItem value="high">High</SelectItem></SelectContent>
              </Select>
              <Select value={form.status} onValueChange={(v) => setForm(p => ({ ...p, status: v }))}>
                <SelectTrigger className="bg-white/5 border-white/10"><SelectValue placeholder="Status" /></SelectTrigger>
                <SelectContent className="bg-slate-900 border-white/10"><SelectItem value="pending">Pending</SelectItem><SelectItem value="in-progress">In Progress</SelectItem><SelectItem value="completed">Completed</SelectItem></SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Select value={form.category} onValueChange={(v) => setForm(p => ({ ...p, category: v }))}>
                <SelectTrigger className="bg-white/5 border-white/10"><SelectValue placeholder="Category" /></SelectTrigger>
                <SelectContent className="bg-slate-900 border-white/10"><SelectItem value="work">Work</SelectItem><SelectItem value="personal">Personal</SelectItem><SelectItem value="health">Health</SelectItem><SelectItem value="finance">Finance</SelectItem><SelectItem value="learning">Learning</SelectItem></SelectContent>
              </Select>
              <Input type="date" value={form.dueDate} onChange={(e) => setForm(p => ({ ...p, dueDate: e.target.value }))} className="bg-white/5 border-white/10" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" className="border-white/10" onClick={() => setShowDialog(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={!form.title.trim() || createTask.isPending || updateTask.isPending}>
              {(createTask.isPending || updateTask.isPending) ? <Loader2 className="h-4 w-4 animate-spin" /> : editTask ? "Save Changes" : "Create Task"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}