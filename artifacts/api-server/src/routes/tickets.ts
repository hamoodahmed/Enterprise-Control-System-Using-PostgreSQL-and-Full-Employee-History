import { Router } from "express";
import { db } from "@workspace/db";
import { ticketsTable, employeesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { CreateTicketBody, UpdateTicketBody, GetTicketParams, UpdateTicketParams, ListTicketsQueryParams } from "@workspace/api-zod";

const router = Router();

router.get("/", async (req, res) => {
  const parsed = ListTicketsQueryParams.safeParse(req.query);
  const qp = parsed.success ? parsed.data : {};
  const conditions = [];
  if (qp.status) conditions.push(eq(ticketsTable.status, qp.status));
  if (qp.priority) conditions.push(eq(ticketsTable.priority, qp.priority));
  if (qp.assigneeId) conditions.push(eq(ticketsTable.assigneeId, qp.assigneeId));

  const assigneeAlias = employeesTable;
  const rows = await db
    .select({ ticket: ticketsTable, empFirst: employeesTable.firstName, empLast: employeesTable.lastName })
    .from(ticketsTable)
    .leftJoin(employeesTable, eq(ticketsTable.assigneeId, employeesTable.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(ticketsTable.createdAt);

  return res.json(rows.map(r => ({
    ...r.ticket,
    assigneeName: r.empFirst ? `${r.empFirst} ${r.empLast}` : null,
    resolvedAt: r.ticket.resolvedAt?.toISOString() ?? null,
    createdAt: r.ticket.createdAt?.toISOString() ?? new Date().toISOString(),
  })));
});

router.post("/", async (req, res) => {
  const parsed = CreateTicketBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid body" });
  const [ticket] = await db.insert(ticketsTable).values(parsed.data as any).returning();
  return res.status(201).json({ ...ticket, resolvedAt: ticket.resolvedAt?.toISOString() ?? null, createdAt: ticket.createdAt?.toISOString() });
});

router.get("/:id", async (req, res) => {
  const parsed = GetTicketParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) return res.status(400).json({ error: "Invalid id" });
  const [ticket] = await db.select().from(ticketsTable).where(eq(ticketsTable.id, parsed.data.id));
  if (!ticket) return res.status(404).json({ error: "Not found" });
  return res.json({ ...ticket, resolvedAt: ticket.resolvedAt?.toISOString() ?? null, createdAt: ticket.createdAt?.toISOString() });
});

router.patch("/:id", async (req, res) => {
  const idParsed = UpdateTicketParams.safeParse({ id: Number(req.params.id) });
  if (!idParsed.success) return res.status(400).json({ error: "Invalid id" });
  const parsed = UpdateTicketBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid body" });
  const data = { ...parsed.data, ...(parsed.data.resolvedAt ? { resolvedAt: new Date(parsed.data.resolvedAt) } : {}) };
  const [ticket] = await db.update(ticketsTable).set(data as any).where(eq(ticketsTable.id, idParsed.data.id)).returning();
  if (!ticket) return res.status(404).json({ error: "Not found" });
  return res.json({ ...ticket, resolvedAt: ticket.resolvedAt?.toISOString() ?? null, createdAt: ticket.createdAt?.toISOString() });
});

export default router;
