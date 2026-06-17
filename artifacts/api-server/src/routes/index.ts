import { Router, type IRouter } from "express";
import healthRouter from "./health";
import tasksRouter from "./tasks";
import eventsRouter from "./events";
import expensesRouter from "./expenses";
import healthRecordsRouter from "./health-records";
import learningRouter from "./learning";
import notificationsRouter from "./notifications";
import dashboardRouter from "./dashboard";
import geminiRouter from "./gemini";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/tasks", tasksRouter);
router.use("/events", eventsRouter);
router.use("/expenses", expensesRouter);
router.use("/health-records", healthRecordsRouter);
router.use("/learning", learningRouter);
router.use("/notifications", notificationsRouter);
router.use("/dashboard", dashboardRouter);
router.use("/gemini", geminiRouter);

export default router;
