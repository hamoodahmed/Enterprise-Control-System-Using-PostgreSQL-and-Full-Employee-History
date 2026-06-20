import { Router } from "express";
import { db } from "@workspace/db";
import { projectsTable, tasksTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import { CreateProjectBody, UpdateProjectBody, GetProjectParams, UpdateProjectParams, DeleteProjectParams, ListProjectsQueryParams } from "@workspace/api-zod";

const router = Router();

router.get("/", async (req, res) => {
  const parsed = ListProjectsQueryParams.safeParse(req.query);
  const qp = parsed.success ? parsed.data : {};

  const rows = await db.select().from(projectsTable)
    .where(qp.status ? eq(projectsTable.status, qp.status) : undefined)
    .orderBy(projectsTable.createdAt);

  const counts = await db
    .select({ projectId: tasksTable.projectId, count: sql<number>`count(*)::int` })
    .from(tasksTable)
    .groupBy(tasksTable.projectId);
  const countMap = Object.fromEntries(counts.map(c => [c.projectId, c.count]));

  return res.json(rows.map(r => ({
    ...r,
    budget: r.budget ? parseFloat(r.budget) : null,
    taskCount: countMap[r.id] ?? 0,
    createdAt: r.createdAt?.toISOString() ?? new Date().toISOString(),
  })));
});

router.post("/", async (req, res) => {
  const parsed = CreateProjectBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid body" });
  const data = { ...parsed.data, budget: parsed.data.budget != null ? String(parsed.data.budget) : null, status: parsed.data.status ?? "planning" };
  const [proj] = await db.insert(projectsTable).values(data as any).returning();
  return res.status(201).json({ ...proj, budget: proj.budget ? parseFloat(proj.budget) : null, createdAt: proj.createdAt?.toISOString() });
});

router.get("/:id", async (req, res) => {
  const parsed = GetProjectParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) return res.status(400).json({ error: "Invalid id" });
  const [proj] = await db.select().from(projectsTable).where(eq(projectsTable.id, parsed.data.id));
  if (!proj) return res.status(404).json({ error: "Not found" });
  return res.json({ ...proj, budget: proj.budget ? parseFloat(proj.budget) : null, createdAt: proj.createdAt?.toISOString() });
});

router.patch("/:id", async (req, res) => {
  const idParsed = UpdateProjectParams.safeParse({ id: Number(req.params.id) });
  if (!idParsed.success) return res.status(400).json({ error: "Invalid id" });
  const parsed = UpdateProjectBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid body" });
  const data = { ...parsed.data, ...(parsed.data.budget != null ? { budget: String(parsed.data.budget) } : {}) };
  const [proj] = await db.update(projectsTable).set(data as any).where(eq(projectsTable.id, idParsed.data.id)).returning();
  if (!proj) return res.status(404).json({ error: "Not found" });
  return res.json({ ...proj, budget: proj.budget ? parseFloat(proj.budget) : null, createdAt: proj.createdAt?.toISOString() });
});

router.delete("/:id", async (req, res) => {
  const parsed = DeleteProjectParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) return res.status(400).json({ error: "Invalid id" });
  await db.delete(projectsTable).where(eq(projectsTable.id, parsed.data.id));
  return res.status(204).send();
});

export default router;
