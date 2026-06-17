import { Router } from "express";
import { db, notificationsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { MarkNotificationReadParams } from "@workspace/api-zod";

const router = Router();

router.get("/", async (req, res) => {
  const notifications = await db.select().from(notificationsTable).orderBy(notificationsTable.createdAt);
  res.json(notifications);
});

router.patch("/:id/read", async (req, res) => {
  const { id } = MarkNotificationReadParams.parse({ id: Number(req.params.id) });
  const [notification] = await db.update(notificationsTable).set({ read: true }).where(eq(notificationsTable.id, id)).returning();
  if (!notification) return res.status(404).json({ error: "Notification not found" });
  res.json(notification);
});

export default router;
