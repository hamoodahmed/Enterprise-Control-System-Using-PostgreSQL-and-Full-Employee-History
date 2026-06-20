import { Router } from "express";
import { db } from "@workspace/db";
import { tasksTable, projectsTable, employeesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { CreateTaskBody, UpdateTaskBody, GetTaskParams, UpdateTaskParams, DeleteTaskParams, ListTasksQueryParams } from "@workspace/api-zod";

const router = Router();

router.get("/", async (req, res) => {
  const parsed = ListTasksQueryParams.safeParse(req.query);
  const qp = parsed.success ? parsed.data : {};
  const conditions = [];
  if (qp.projectId) conditions.push(eq(tasksTable.projectId, qp.projectId));
  if (qp.status) conditions.push(eq(tasksTable.status, qp.status));
  if (qp.assigneeId) conditions.push(eq(tasksTable.assigneeId, qp.assigneeId));

  const rows = await db
    .select({ task: tasksTable, projName: projectsTable.name, empFirst: employeesTable.firstName, empLast: employeesTable.lastName })
    .from(tasksTable)
    .leftJoin(projectsTable, eq(tasksTable.projectId, projectsTable.id))
    .leftJoin(employeesTable, eq(tasksTable.assigneeId, employeesTable.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(tasksTable.createdAt);

  return res.json(rows.map(r => ({
    ...r.task,
    projectName: r.projName,
    assigneeName: r.empFirst ? `${r.empFirst} ${r.empLast}` : null,
    createdAt: r.task.createdAt?.toISOString() ?? new Date().toISOString(),
  })));
});

router.post("/", async (req, res) => {
  const parsed = CreateTaskBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid body" });
  const data = { ...parsed.data, status: parsed.data.status ?? "todo" };
  const [task] = await db.insert(tasksTable).values(data as any).returning();
  return res.status(201).json({ ...task, createdAt: task.createdAt?.toISOString() });
});

router.get("/:id", async (req, res) => {
  const parsed = GetTaskParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) return res.status(400).json({ error: "Invalid id" });
  const [task] = await db.select().from(tasksTable).where(eq(tasksTable.id, parsed.data.id));
  if (!task) return res.status(404).json({ error: "Not found" });
  return res.json({ ...task, createdAt: task.createdAt?.toISOString() });
});

router.patch("/:id", async (req, res) => {
  const idParsed = UpdateTaskParams.safeParse({ id: Number(req.params.id) });
  if (!idParsed.success) return res.status(400).json({ error: "Invalid id" });
  const parsed = UpdateTaskBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid body" });
  const [task] = await db.update(tasksTable).set(parsed.data as any).where(eq(tasksTable.id, idParsed.data.id)).returning();
  if (!task) return res.status(404).json({ error: "Not found" });
  return res.json({ ...task, createdAt: task.createdAt?.toISOString() });
});

router.delete("/:id", async (req, res) => {
  const parsed = DeleteTaskParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) return res.status(400).json({ error: "Invalid id" });
  await db.delete(tasksTable).where(eq(tasksTable.id, parsed.data.id));
  return res.status(204).send();
});

export default router;
