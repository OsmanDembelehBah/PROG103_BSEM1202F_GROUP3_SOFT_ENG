import { Router } from "express";
import { db, learningRecordsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { CreateLearningRecordBody, UpdateLearningRecordBody, UpdateLearningRecordParams, DeleteLearningRecordParams } from "@workspace/api-zod";

const router = Router();

router.get("/", async (req, res) => {
  const records = await db.select().from(learningRecordsTable).orderBy(learningRecordsTable.createdAt);
  res.json(records);
});

router.post("/", async (req, res) => {
  const body = CreateLearningRecordBody.parse(req.body);
  const [record] = await db.insert(learningRecordsTable).values(body).returning();
  res.status(201).json(record);
});

router.patch("/:id", async (req, res) => {
  const { id } = UpdateLearningRecordParams.parse({ id: Number(req.params.id) });
  const body = UpdateLearningRecordBody.parse(req.body);
  const [record] = await db.update(learningRecordsTable).set(body).where(eq(learningRecordsTable.id, id)).returning();
  if (!record) return res.status(404).json({ error: "Learning record not found" });
  res.json(record);
});

router.delete("/:id", async (req, res) => {
  const { id } = DeleteLearningRecordParams.parse({ id: Number(req.params.id) });
  await db.delete(learningRecordsTable).where(eq(learningRecordsTable.id, id));
  res.status(204).send();
});

export default router;
