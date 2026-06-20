import { Router } from "express";
import { db } from "@workspace/db";
import { employeesTable, departmentsTable } from "@workspace/db";
import { eq, sql, ilike, and } from "drizzle-orm";
import {
  CreateEmployeeBody, UpdateEmployeeBody, GetEmployeeParams,
  UpdateEmployeeParams, DeleteEmployeeParams, ListEmployeesQueryParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/stats", async (_req, res) => {
  const [total] = await db.select({ count: sql<number>`count(*)::int` }).from(employeesTable);
  const [active] = await db.select({ count: sql<number>`count(*)::int` }).from(employeesTable).where(eq(employeesTable.status, "active"));
  const byDept = await db
    .select({ name: departmentsTable.name, count: sql<number>`count(${employeesTable.id})::int` })
    .from(employeesTable)
    .leftJoin(departmentsTable, eq(employeesTable.departmentId, departmentsTable.id))
    .groupBy(departmentsTable.name);
  return res.json({ total: total?.count ?? 0, active: active?.count ?? 0, byDepartment: byDept.map(d => ({ name: d.name ?? "Unknown", count: d.count })) });
});

router.get("/", async (req, res) => {
  const parsed = ListEmployeesQueryParams.safeParse(req.query);
  const qp = parsed.success ? parsed.data : {};
  const conditions = [];
  if (qp.departmentId) conditions.push(eq(employeesTable.departmentId, qp.departmentId));
  if (qp.status) conditions.push(eq(employeesTable.status, qp.status));
  if (qp.search) conditions.push(ilike(employeesTable.firstName, `%${qp.search}%`));

  const rows = await db
    .select({
      emp: employeesTable,
      deptName: departmentsTable.name,
    })
    .from(employeesTable)
    .leftJoin(departmentsTable, eq(employeesTable.departmentId, departmentsTable.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(employeesTable.firstName);

  return res.json(rows.map(r => ({
    ...r.emp,
    salary: r.emp.salary ? parseFloat(r.emp.salary) : null,
    departmentName: r.deptName,
    createdAt: r.emp.createdAt?.toISOString() ?? new Date().toISOString(),
  })));
});

router.post("/", async (req, res) => {
  const parsed = CreateEmployeeBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid body" });
  const data = { ...parsed.data, salary: parsed.data.salary != null ? String(parsed.data.salary) : null };
  const [emp] = await db.insert(employeesTable).values(data as any).returning();
  return res.status(201).json({ ...emp, salary: emp.salary ? parseFloat(emp.salary) : null, createdAt: emp.createdAt?.toISOString() });
});

router.get("/:id", async (req, res) => {
  const parsed = GetEmployeeParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) return res.status(400).json({ error: "Invalid id" });
  const rows = await db
    .select({ emp: employeesTable, deptName: departmentsTable.name })
    .from(employeesTable)
    .leftJoin(departmentsTable, eq(employeesTable.departmentId, departmentsTable.id))
    .where(eq(employeesTable.id, parsed.data.id));
  if (!rows.length) return res.status(404).json({ error: "Not found" });
  const r = rows[0];
  return res.json({ ...r.emp, salary: r.emp.salary ? parseFloat(r.emp.salary) : null, departmentName: r.deptName, createdAt: r.emp.createdAt?.toISOString() });
});

router.patch("/:id", async (req, res) => {
  const idParsed = UpdateEmployeeParams.safeParse({ id: Number(req.params.id) });
  if (!idParsed.success) return res.status(400).json({ error: "Invalid id" });
  const parsed = UpdateEmployeeBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid body" });
  const data = { ...parsed.data, ...(parsed.data.salary != null ? { salary: String(parsed.data.salary) } : {}) };
  const [emp] = await db.update(employeesTable).set(data as any).where(eq(employeesTable.id, idParsed.data.id)).returning();
  if (!emp) return res.status(404).json({ error: "Not found" });
  return res.json({ ...emp, salary: emp.salary ? parseFloat(emp.salary) : null, createdAt: emp.createdAt?.toISOString() });
});

router.delete("/:id", async (req, res) => {
  const parsed = DeleteEmployeeParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) return res.status(400).json({ error: "Invalid id" });
  await db.delete(employeesTable).where(eq(employeesTable.id, parsed.data.id));
  return res.status(204).send();
});

export default router;
