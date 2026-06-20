import { Router } from "express";
import { db } from "@workspace/db";
import { departmentsTable, employeesTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import { CreateDepartmentBody, UpdateDepartmentBody, GetDepartmentParams, UpdateDepartmentParams, DeleteDepartmentParams } from "@workspace/api-zod";

const router = Router();

router.get("/", async (_req, res) => {
  const depts = await db.select().from(departmentsTable).orderBy(departmentsTable.name);
  const counts = await db
    .select({ departmentId: employeesTable.departmentId, count: sql<number>`count(*)::int` })
    .from(employeesTable)
    .groupBy(employeesTable.departmentId);
  const countMap = Object.fromEntries(counts.map(c => [c.departmentId, c.count]));
  return res.json(depts.map(d => ({
    ...d,
    employeeCount: countMap[d.id] ?? 0,
    createdAt: d.createdAt?.toISOString() ?? new Date().toISOString(),
  })));
});

router.post("/", async (req, res) => {
  const parsed = CreateDepartmentBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid body" });
  const [dept] = await db.insert(departmentsTable).values(parsed.data).returning();
  return res.status(201).json({ ...dept, employeeCount: 0, createdAt: dept.createdAt?.toISOString() });
});

router.get("/:id", async (req, res) => {
  const parsed = GetDepartmentParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) return res.status(400).json({ error: "Invalid id" });
  const [dept] = await db.select().from(departmentsTable).where(eq(departmentsTable.id, parsed.data.id));
  if (!dept) return res.status(404).json({ error: "Not found" });
  return res.json({ ...dept, createdAt: dept.createdAt?.toISOString() });
});

router.patch("/:id", async (req, res) => {
  const idParsed = UpdateDepartmentParams.safeParse({ id: Number(req.params.id) });
  if (!idParsed.success) return res.status(400).json({ error: "Invalid id" });
  const parsed = UpdateDepartmentBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid body" });
  const [dept] = await db.update(departmentsTable).set(parsed.data).where(eq(departmentsTable.id, idParsed.data.id)).returning();
  if (!dept) return res.status(404).json({ error: "Not found" });
  return res.json({ ...dept, createdAt: dept.createdAt?.toISOString() });
});

router.delete("/:id", async (req, res) => {
  const parsed = DeleteDepartmentParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) return res.status(400).json({ error: "Invalid id" });
  await db.delete(departmentsTable).where(eq(departmentsTable.id, parsed.data.id));
  return res.status(204).send();
});

export default router;
