import { Router } from "express";
import { db, tasksTable, expensesTable, eventsTable, notificationsTable } from "@workspace/db";
import { eq, sql, gt } from "drizzle-orm";

const router = Router();

router.get("/summary", async (req, res) => {
  const today = new Date().toISOString().split("T")[0];

  const [tasksStats] = await db.select({
    total: sql<number>`count(*)::int`,
    completed: sql<number>`count(*) filter (where ${tasksTable.status} = 'completed')::int`,
    pending: sql<number>`count(*) filter (where ${tasksTable.status} = 'pending')::int`,
  }).from(tasksTable);

  const [expenseStats] = await db.select({
    totalExpenses: sql<number>`coalesce(sum(case when ${expensesTable.type} = 'expense' then ${expensesTable.amount}::numeric else 0 end), 0)::float`,
    totalIncome: sql<number>`coalesce(sum(case when ${expensesTable.type} = 'income' then ${expensesTable.amount}::numeric else 0 end), 0)::float`,
  }).from(expensesTable);

  const [eventStats] = await db.select({
    upcoming: sql<number>`count(*)::int`,
  }).from(eventsTable).where(gt(eventsTable.startDate, today));

  const [notifStats] = await db.select({
    unread: sql<number>`count(*) filter (where ${notificationsTable.read} = false)::int`,
  }).from(notificationsTable);

  const completedTasks = tasksStats?.completed ?? 0;
  const totalTasks = tasksStats?.total ?? 0;
  const productivityScore = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  res.json({
    totalTasks: totalTasks,
    completedTasks: completedTasks,
    pendingTasks: tasksStats?.pending ?? 0,
    totalExpenses: expenseStats?.totalExpenses ?? 0,
    totalIncome: expenseStats?.totalIncome ?? 0,
    upcomingEvents: eventStats?.upcoming ?? 0,
    unreadNotifications: notifStats?.unread ?? 0,
    productivityScore,
  });
});

export default router;
