import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import {
  useListExpenses, useCreateExpense, useDeleteExpense,
  getListExpensesQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from "recharts";
import { TrendingUp, TrendingDown, DollarSign, Plus, Trash2, Loader2 } from "lucide-react";

type Expense = { id: number; title: string; amount: number; category: string; type: string; date: string };

const CATEGORY_COLORS: Record<string, string> = {
  food: "#3b82f6", salary: "#22c55e", entertainment: "#a855f7", health: "#f59e0b",
  transport: "#06b6d4", freelance: "#10b981", shopping: "#ec4899", other: "#6b7280",
};
const EMPTY_FORM = { title: "", amount: "", category: "other", type: "expense", date: new Date().toISOString().split("T")[0] };

export default function FinancePage() {
  const qc = useQueryClient();
  const [showDialog, setShowDialog] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const { data: expenses = [], isLoading } = useListExpenses();
  const createExpense = useCreateExpense({ mutation: { onSuccess: () => { qc.invalidateQueries({ queryKey: getListExpensesQueryKey() }); setShowDialog(false); setForm(EMPTY_FORM); } } });
  const deleteExpense = useDeleteExpense({ mutation: { onSuccess: () => qc.invalidateQueries({ queryKey: getListExpensesQueryKey() }) } });

  const typed = expenses as Expense[];
  const income = typed.filter(e => e.type === "income").reduce((s, e) => s + Number(e.amount), 0);
  const totalExpenses = typed.filter(e => e.type === "expense").reduce((s, e) => s + Number(e.amount), 0);
  const balance = income - totalExpenses;

  const categoryData = Object.entries(
    typed.filter(e => e.type === "expense").reduce((acc, e) => {
      acc[e.category] = (acc[e.category] ?? 0) + Number(e.amount);
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, value]) => ({ name, value: parseFloat(value.toFixed(2)) }));

  const barData = typed.reduce((acc, e) => {
    const month = e.date?.slice(0, 7) ?? "Unknown";
    const found = acc.find(a => a.month === month);
    if (found) { if (e.type === "income") found.income += Number(e.amount); else found.expense += Number(e.amount); }
    else { acc.push({ month, income: e.type === "income" ? Number(e.amount) : 0, expense: e.type === "expense" ? Number(e.amount) : 0 }); }
    return acc;
  }, [] as { month: string; income: number; expense: number }[]);

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Finance</h1>
            <p className="text-muted-foreground">Track income, expenses, and budget.</p>
          </div>
          <Button onClick={() => setShowDialog(true)} className="gap-2"><Plus className="h-4 w-4" /> Add Entry</Button>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-3 gap-4">
          <Card className="border-white/10 bg-white/5">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Total Income</span>
                <TrendingUp className="h-4 w-4 text-green-500" />
              </div>
              <div className="text-2xl font-bold text-green-500">${income.toFixed(2)}</div>
            </CardContent>
          </Card>
          <Card className="border-white/10 bg-white/5">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Total Expenses</span>
                <TrendingDown className="h-4 w-4 text-red-500" />
              </div>
              <div className="text-2xl font-bold text-red-500">${totalExpenses.toFixed(2)}</div>
            </CardContent>
          </Card>
          <Card className="border-white/10 bg-white/5">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Net Balance</span>
                <DollarSign className={`h-4 w-4 ${balance >= 0 ? "text-blue-400" : "text-red-400"}`} />
              </div>
              <div className={`text-2xl font-bold ${balance >= 0 ? "text-blue-400" : "text-red-400"}`}>${balance.toFixed(2)}</div>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-2 gap-4">
          <Card className="border-white/10 bg-white/5">
            <CardHeader><CardTitle className="text-sm">Spending by Category</CardTitle></CardHeader>
            <CardContent>
              {categoryData.length === 0 ? (
                <div className="flex items-center justify-center h-48 text-muted-foreground text-sm">No expense data</div>
              ) : (
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={categoryData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                      {categoryData.map((entry) => (
                        <Cell key={entry.name} fill={CATEGORY_COLORS[entry.name] ?? "#6b7280"} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8 }} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
          <Card className="border-white/10 bg-white/5">
            <CardHeader><CardTitle className="text-sm">Income vs Expenses</CardTitle></CardHeader>
            <CardContent>
              {barData.length === 0 ? (
                <div className="flex items-center justify-center h-48 text-muted-foreground text-sm">No data yet</div>
              ) : (
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={barData}>
                    <XAxis dataKey="month" tick={{ fill: "#94a3b8", fontSize: 11 }} />
                    <YAxis tick={{ fill: "#94a3b8", fontSize: 11 }} />
                    <Tooltip contentStyle={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8 }} />
                    <Legend />
                    <Bar dataKey="income" fill="#22c55e" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="expense" fill="#ef4444" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Transaction list */}
        <Card className="border-white/10 bg-white/5">
          <CardHeader><CardTitle className="text-sm">Recent Transactions</CardTitle></CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
            ) : typed.length === 0 ? (
              <p className="text-center text-muted-foreground py-8 text-sm">No transactions yet.</p>
            ) : (
              <div className="space-y-2">
                {typed.slice().sort((a, b) => b.date.localeCompare(a.date)).map((e) => (
                  <div key={e.id} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full" style={{ background: CATEGORY_COLORS[e.category] ?? "#6b7280" }} />
                      <div>
                        <p className="text-sm font-medium">{e.title}</p>
                        <p className="text-xs text-muted-foreground">{e.category} · {e.date}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`font-semibold text-sm ${e.type === "income" ? "text-green-500" : "text-red-400"}`}>
                        {e.type === "income" ? "+" : "-"}${Number(e.amount).toFixed(2)}
                      </span>
                      <Badge variant="outline" className={`text-xs border-white/20 ${e.type === "income" ? "text-green-400" : "text-red-400"}`}>{e.type}</Badge>
                      <Button size="icon" variant="ghost" className="h-7 w-7 hover:text-red-400" onClick={() => deleteExpense.mutate({ id: e.id })}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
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
          <DialogHeader><DialogTitle>Add Transaction</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <Input placeholder="Title" value={form.title} onChange={(e) => setForm(p => ({ ...p, title: e.target.value }))} className="bg-white/5 border-white/10" />
            <Input type="number" placeholder="Amount" value={form.amount} onChange={(e) => setForm(p => ({ ...p, amount: e.target.value }))} className="bg-white/5 border-white/10" />
            <div className="grid grid-cols-2 gap-3">
              <Select value={form.type} onValueChange={(v) => setForm(p => ({ ...p, type: v }))}>
                <SelectTrigger className="bg-white/5 border-white/10"><SelectValue placeholder="Type" /></SelectTrigger>
                <SelectContent className="bg-slate-900 border-white/10"><SelectItem value="income">Income</SelectItem><SelectItem value="expense">Expense</SelectItem></SelectContent>
              </Select>
              <Select value={form.category} onValueChange={(v) => setForm(p => ({ ...p, category: v }))}>
                <SelectTrigger className="bg-white/5 border-white/10"><SelectValue placeholder="Category" /></SelectTrigger>
                <SelectContent className="bg-slate-900 border-white/10">
                  {["salary","freelance","food","entertainment","health","transport","shopping","other"].map(c => <SelectItem key={c} value={c} className="capitalize">{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <Input type="date" value={form.date} onChange={(e) => setForm(p => ({ ...p, date: e.target.value }))} className="bg-white/5 border-white/10" />
          </div>
          <DialogFooter>
            <Button variant="outline" className="border-white/10" onClick={() => setShowDialog(false)}>Cancel</Button>
            <Button onClick={() => createExpense.mutate({ data: { title: form.title, amount: parseFloat(form.amount), category: form.category, type: form.type, date: form.date } })} disabled={!form.title || !form.amount || createExpense.isPending}>
              {createExpense.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Add"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}