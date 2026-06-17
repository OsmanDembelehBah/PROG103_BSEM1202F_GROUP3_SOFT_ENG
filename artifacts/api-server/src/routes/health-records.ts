import { Router } from "express";
import { db, healthRecordsTable } from "@workspace/db";
import { CreateHealthRecordBody } from "@workspace/api-zod";

const router = Router();

router.get("/", async (req, res) => {
  const records = await db.select().from(healthRecordsTable).orderBy(healthRecordsTable.date);
  res.json(records);
});

router.post("/", async (req, res) => {
  const body = CreateHealthRecordBody.parse(req.body);
  const [record] = await db.insert(healthRecordsTable).values(body).returning();
  res.status(201).json(record);
});

export default router;
