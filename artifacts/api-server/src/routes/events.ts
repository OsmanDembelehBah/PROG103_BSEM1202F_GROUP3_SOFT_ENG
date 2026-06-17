import { Router } from "express";
import { db, eventsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { CreateEventBody, UpdateEventBody, UpdateEventParams, DeleteEventParams } from "@workspace/api-zod";

const router = Router();

router.get("/", async (req, res) => {
  const events = await db.select().from(eventsTable).orderBy(eventsTable.startDate);
  res.json(events);
});

router.post("/", async (req, res) => {
  const body = CreateEventBody.parse(req.body);
  const [event] = await db.insert(eventsTable).values(body).returning();
  res.status(201).json(event);
});

router.patch("/:id", async (req, res) => {
  const { id } = UpdateEventParams.parse({ id: Number(req.params.id) });
  const body = UpdateEventBody.parse(req.body);
  const [event] = await db.update(eventsTable).set(body).where(eq(eventsTable.id, id)).returning();
  if (!event) return res.status(404).json({ error: "Event not found" });
  res.json(event);
});

router.delete("/:id", async (req, res) => {
  const { id } = DeleteEventParams.parse({ id: Number(req.params.id) });
  await db.delete(eventsTable).where(eq(eventsTable.id, id));
  res.status(204).send();
});

export default router;
