import { Router } from "express";
import { db } from "@workspace/db";
import { leadsTable, employeesTable } from "@workspace/db";
import { eq, ilike, and } from "drizzle-orm";
import { CreateLeadBody, UpdateLeadBody, GetLeadParams, UpdateLeadParams, DeleteLeadParams, ListLeadsQueryParams } from "@workspace/api-zod";

const router = Router();

router.get("/", async (req, res) => {
  const parsed = ListLeadsQueryParams.safeParse(req.query);
  const qp = parsed.success ? parsed.data : {};
  const conditions = [];
  if (qp.status) conditions.push(eq(leadsTable.status, qp.status));
  if (qp.search) conditions.push(ilike(leadsTable.name, `%${qp.search}%`));

  const rows = await db
    .select({ lead: leadsTable, empFirst: employeesTable.firstName, empLast: employeesTable.lastName })
    .from(leadsTable)
    .leftJoin(employeesTable, eq(leadsTable.assignedTo, employeesTable.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(leadsTable.createdAt);

  return res.json(rows.map(r => ({
    ...r.lead,
    value: r.lead.value ? parseFloat(r.lead.value) : null,
    assigneeName: r.empFirst ? `${r.empFirst} ${r.empLast}` : null,
    createdAt: r.lead.createdAt?.toISOString() ?? new Date().toISOString(),
  })));
});

router.post("/", async (req, res) => {
  const parsed = CreateLeadBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid body" });
  const data = { ...parsed.data, value: parsed.data.value != null ? String(parsed.data.value) : null, status: parsed.data.status ?? "new" };
  const [lead] = await db.insert(leadsTable).values(data as any).returning();
  return res.status(201).json({ ...lead, value: lead.value ? parseFloat(lead.value) : null, createdAt: lead.createdAt?.toISOString() });
});

router.get("/:id", async (req, res) => {
  const parsed = GetLeadParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) return res.status(400).json({ error: "Invalid id" });
  const [lead] = await db.select().from(leadsTable).where(eq(leadsTable.id, parsed.data.id));
  if (!lead) return res.status(404).json({ error: "Not found" });
  return res.json({ ...lead, value: lead.value ? parseFloat(lead.value) : null, createdAt: lead.createdAt?.toISOString() });
});

router.patch("/:id", async (req, res) => {
  const idParsed = UpdateLeadParams.safeParse({ id: Number(req.params.id) });
  if (!idParsed.success) return res.status(400).json({ error: "Invalid id" });
  const parsed = UpdateLeadBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid body" });
  const data = { ...parsed.data, ...(parsed.data.value != null ? { value: String(parsed.data.value) } : {}) };
  const [lead] = await db.update(leadsTable).set(data as any).where(eq(leadsTable.id, idParsed.data.id)).returning();
  if (!lead) return res.status(404).json({ error: "Not found" });
  return res.json({ ...lead, value: lead.value ? parseFloat(lead.value) : null, createdAt: lead.createdAt?.toISOString() });
});

router.delete("/:id", async (req, res) => {
  const parsed = DeleteLeadParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) return res.status(400).json({ error: "Invalid id" });
  await db.delete(leadsTable).where(eq(leadsTable.id, parsed.data.id));
  return res.status(204).send();
});

export default router;
