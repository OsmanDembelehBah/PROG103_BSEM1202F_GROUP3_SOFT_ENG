import { Router } from "express";
import { db, expensesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { CreateExpenseBody, UpdateExpenseBody, UpdateExpenseParams, DeleteExpenseParams } from "@workspace/api-zod";

const router = Router();

router.get("/", async (req, res) => {
  const expenses = await db.select().from(expensesTable).orderBy(expensesTable.date);
  res.json(expenses.map(e => ({ ...e, amount: Number(e.amount) })));
});

router.post("/", async (req, res) => {
  const body = CreateExpenseBody.parse(req.body);
  const [expense] = await db.insert(expensesTable).values({ ...body, amount: String(body.amount) }).returning();
  res.status(201).json({ ...expense, amount: Number(expense.amount) });
});

router.patch("/:id", async (req, res) => {
  const { id } = UpdateExpenseParams.parse({ id: Number(req.params.id) });
  const body = UpdateExpenseBody.parse(req.body);
  const updateData = body.amount !== undefined ? { ...body, amount: String(body.amount) } : body;
  const [expense] = await db.update(expensesTable).set(updateData).where(eq(expensesTable.id, id)).returning();
  if (!expense) return res.status(404).json({ error: "Expense not found" });
  res.json({ ...expense, amount: Number(expense.amount) });
});

router.delete("/:id", async (req, res) => {
  const { id } = DeleteExpenseParams.parse({ id: Number(req.params.id) });
  await db.delete(expensesTable).where(eq(expensesTable.id, id));
  res.status(204).send();
});

export default router;
