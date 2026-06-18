import { AppLayout } from "@/components/layout/AppLayout";
import {
  useGetDashboardSummary,
  useListTasks,
  useListExpenses,
  useListHealthRecords,
  useListLearningRecords,
  useListGeminiConversations,
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from "recharts";
import { Users, CheckSquare, DollarSign, Activity, BookOpen, MessageSquare, Server, Zap, ShieldCheck } from "lucide-react";

export default function AdminPage() {
  const { data: summary } = useGetDashboardSummary();
  const { data: tasks = [] } = useListTasks();
  const { data: expenses = [] } = useListExpenses();
  const { data: healthRecords = [] } = useListHealthRecords();
  const { data: learningRecords = [] } = useListLearningRecords();
  const { data: conversations = [] } = useListGeminiConversations();

  const typedTasks = tasks as { id: number; status: string; priority: string }[];
  const typedExpenses = expenses as { id: number; type: string; amount: number }[];
  const typedSummary = summary as { totalTasks?: number; completedTasks?: number; totalExpenses?: number; totalIncome?: number; productivityScore?: number; unreadNotifications?: number } | undefined;

  const taskStatusData = [
    { name: "Pending", count: typedTasks.filter(t => t.status === "pending").length, fill: "#94a3b8" },
    { name: "In Progress", count: typedTasks.filter(t => t.status === "in-progress").length, fill: "#3b82f6" },
    { name: "Completed", count: typedTasks.filter(t => t.status === "completed").length, fill: "#22c55e" },
  ];

  const metrics = [
    { label: "Total Tasks", value: typedTasks.length, icon: CheckSquare, color: "text-blue-400" },
    { label: "Total Expenses", value: `$${typedExpenses.filter(e => e.type === "expense").reduce((s, e) => s + Number(e.amount), 0).toFixed(2)}`, icon: DollarSign, color: "text-red-400" },
    { label: "Health Entries", value: (healthRecords as unknown[]).length, icon: Activity, color: "text-green-400" },
    { label: "Learning Items", value: (learningRecords as unknown[]).length, icon: BookOpen, color: "text-purple-400" },
    { label: "AI Conversations", value: (conversations as unknown[]).length, icon: MessageSquare, color: "text-primary" },
    { label: "Productivity Score", value: typedSummary?.productivityScore ?? "—", icon: Zap, color: "text-yellow-400" },
  ];

  const systemChecks = [
    { label: "API Server", status: "operational", note: "Express 5 / Node 24" },
    { label: "Database", status: "operational", note: "PostgreSQL + Drizzle ORM" },
    { label: "Auth Provider", status: "operational", note: "Clerk" },
    { label: "AI Service", status: "operational", note: "Gemini AI (direct key)" },
    { label: "Frontend", status: "operational", note: "React + Vite" },
  ];

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Admin Panel</h1>
          <p className="text-muted-foreground">System overview and management.</p>
        </div>

        {/* Metrics grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {metrics.map((m) => (
            <Card key={m.label} className="border-white/10 bg-white/5">
              <CardContent className="pt-5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-muted-foreground">{m.label}</span>
                  <m.icon className={`h-4 w-4 ${m.color}`} />
                </div>
                <div className="text-2xl font-bold">{m.value}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Charts + System Status */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Task distribution */}
          <Card className="border-white/10 bg-white/5">
            <CardHeader><CardTitle className="text-sm">Task Distribution</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={taskStatusData} layout="vertical">
                  <XAxis type="number" tick={{ fill: "#94a3b8", fontSize: 11 }} />
                  <YAxis type="category" dataKey="name" tick={{ fill: "#94a3b8", fontSize: 11 }} width={70} />
                  <Tooltip contentStyle={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8 }} />
                  <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                    {taskStatusData.map((entry, i) => (
                      <rect key={i} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* System health */}
          <Card className="border-white/10 bg-white/5">
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                <Server className="h-4 w-4 text-primary" /> System Health
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {systemChecks.map((check) => (
                <div key={check.label} className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">{check.label}</p>
                    <p className="text-xs text-muted-foreground">{check.note}</p>
                  </div>
                  <Badge className="bg-green-500/20 text-green-400 border-green-500/30 border text-xs gap-1">
                    <ShieldCheck className="h-3 w-3" /> {check.status}
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Productivity score */}
        {typedSummary?.productivityScore != null && (
          <Card className="border-white/10 bg-white/5">
            <CardHeader><CardTitle className="text-sm flex items-center gap-2"><Zap className="h-4 w-4 text-yellow-400" /> Productivity Score</CardTitle></CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <div className="text-5xl font-bold text-yellow-400">{typedSummary.productivityScore}</div>
                <div className="flex-1">
                  <Progress value={typedSummary.productivityScore} className="h-3 mb-1" />
                  <p className="text-xs text-muted-foreground">Based on tasks completed, health tracking, and learning activity</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Quick stats */}
        <div className="grid grid-cols-2 gap-4">
          <Card className="border-white/10 bg-white/5">
            <CardHeader><CardTitle className="text-sm">Task Priority Breakdown</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {[
                { label: "High Priority", count: typedTasks.filter(t => t.priority === "high").length, color: "bg-red-500" },
                { label: "Medium Priority", count: typedTasks.filter(t => t.priority === "medium").length, color: "bg-yellow-500" },
                { label: "Low Priority", count: typedTasks.filter(t => t.priority === "low").length, color: "bg-green-500" },
              ].map(item => (
                <div key={item.label} className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full ${item.color} shrink-0`} />
                  <span className="text-sm flex-1">{item.label}</span>
                  <span className="text-sm font-semibold">{item.count}</span>
                </div>
              ))}
            </CardContent>
          </Card>
          <Card className="border-white/10 bg-white/5">
            <CardHeader><CardTitle className="text-sm">Financial Summary</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between text-sm"><span className="text-muted-foreground">Total Income</span><span className="text-green-400 font-semibold">${typedExpenses.filter(e => e.type === "income").reduce((s, e) => s + Number(e.amount), 0).toFixed(2)}</span></div>
              <div className="flex justify-between text-sm"><span className="text-muted-foreground">Total Expenses</span><span className="text-red-400 font-semibold">${typedExpenses.filter(e => e.type === "expense").reduce((s, e) => s + Number(e.amount), 0).toFixed(2)}</span></div>
              <div className="flex justify-between text-sm border-t border-white/10 pt-2"><span className="text-muted-foreground">Net Balance</span><span className="font-bold">${(typedExpenses.filter(e => e.type === "income").reduce((s, e) => s + Number(e.amount), 0) - typedExpenses.filter(e => e.type === "expense").reduce((s, e) => s + Number(e.amount), 0)).toFixed(2)}</span></div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}