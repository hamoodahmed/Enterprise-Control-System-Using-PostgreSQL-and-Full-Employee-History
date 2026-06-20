import { Router } from "express";
import { db } from "@workspace/db";
import { leavesTable, employeesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { CreateLeaveBody, UpdateLeaveBody, GetLeaveParams, UpdateLeaveParams, ListLeavesQueryParams } from "@workspace/api-zod";

const router = Router();

router.get("/", async (req, res) => {
  const parsed = ListLeavesQueryParams.safeParse(req.query);
  const qp = parsed.success ? parsed.data : {};
  const conditions = [];
  if (qp.status) conditions.push(eq(leavesTable.status, qp.status));
  if (qp.employeeId) conditions.push(eq(leavesTable.employeeId, qp.employeeId));

  const rows = await db
    .select({ leave: leavesTable, empFirst: employeesTable.firstName, empLast: employeesTable.lastName })
    .from(leavesTable)
    .leftJoin(employeesTable, eq(leavesTable.employeeId, employeesTable.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(leavesTable.createdAt);

  return res.json(rows.map(r => ({
    ...r.leave,
    employeeName: r.empFirst ? `${r.empFirst} ${r.empLast}` : null,
    createdAt: r.leave.createdAt?.toISOString() ?? new Date().toISOString(),
  })));
});

router.post("/", async (req, res) => {
  const parsed = CreateLeaveBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid body" });
  const [leave] = await db.insert(leavesTable).values(parsed.data as any).returning();
  return res.status(201).json({ ...leave, createdAt: leave.createdAt?.toISOString() });
});

router.get("/:id", async (req, res) => {
  const parsed = GetLeaveParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) return res.status(400).json({ error: "Invalid id" });
  const rows = await db
    .select({ leave: leavesTable, empFirst: employeesTable.firstName, empLast: employeesTable.lastName })
    .from(leavesTable)
    .leftJoin(employeesTable, eq(leavesTable.employeeId, employeesTable.id))
    .where(eq(leavesTable.id, parsed.data.id));
  if (!rows.length) return res.status(404).json({ error: "Not found" });
  const r = rows[0];
  return res.json({ ...r.leave, employeeName: r.empFirst ? `${r.empFirst} ${r.empLast}` : null, createdAt: r.leave.createdAt?.toISOString() });
});

router.patch("/:id", async (req, res) => {
  const idParsed = UpdateLeaveParams.safeParse({ id: Number(req.params.id) });
  if (!idParsed.success) return res.status(400).json({ error: "Invalid id" });
  const parsed = UpdateLeaveBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid body" });
  const [leave] = await db.update(leavesTable).set(parsed.data as any).where(eq(leavesTable.id, idParsed.data.id)).returning();
  if (!leave) return res.status(404).json({ error: "Not found" });
  return res.json({ ...leave, createdAt: leave.createdAt?.toISOString() });
});

export default router;
