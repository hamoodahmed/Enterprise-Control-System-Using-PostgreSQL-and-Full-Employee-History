import { Router } from "express";
import { db } from "@workspace/db";
import { salesOrdersTable, customersTable } from "@workspace/db";
import { eq, and, sql } from "drizzle-orm";
import {
  CreateSalesOrderBody, UpdateSalesOrderBody, GetSalesOrderParams,
  UpdateSalesOrderParams, ListSalesOrdersQueryParams,
} from "@workspace/api-zod";

const router = Router();

let orderSeq = 1000;

router.get("/summary", async (_req, res) => {
  const [revenue] = await db.select({ total: sql<number>`coalesce(sum(total_amount::numeric), 0)::float` }).from(salesOrdersTable).where(eq(salesOrdersTable.status, "delivered"));
  const statuses = ["pending", "confirmed", "delivered", "cancelled"];
  const counts: Record<string, number> = {};
  for (const s of statuses) {
    const [r] = await db.select({ count: sql<number>`count(*)::int` }).from(salesOrdersTable).where(eq(salesOrdersTable.status, s));
    counts[s] = r?.count ?? 0;
  }
  return res.json({ totalRevenue: revenue?.total ?? 0, pending: counts.pending, confirmed: counts.confirmed, delivered: counts.delivered, cancelled: counts.cancelled });
});

router.get("/", async (req, res) => {
  const parsed = ListSalesOrdersQueryParams.safeParse(req.query);
  const qp = parsed.success ? parsed.data : {};
  const conditions = [];
  if (qp.status) conditions.push(eq(salesOrdersTable.status, qp.status));
  if (qp.customerId) conditions.push(eq(salesOrdersTable.customerId, qp.customerId));

  const rows = await db
    .select({ order: salesOrdersTable, custName: customersTable.name })
    .from(salesOrdersTable)
    .leftJoin(customersTable, eq(salesOrdersTable.customerId, customersTable.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(salesOrdersTable.createdAt);

  return res.json(rows.map(r => ({
    ...r.order,
    totalAmount: parseFloat(r.order.totalAmount ?? "0"),
    customerName: r.custName,
    createdAt: r.order.createdAt?.toISOString() ?? new Date().toISOString(),
  })));
});

router.post("/", async (req, res) => {
  const parsed = CreateSalesOrderBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid body" });
  orderSeq++;
  const data = { ...parsed.data, totalAmount: String(parsed.data.totalAmount), orderNumber: `SO-${orderSeq}`, status: parsed.data.status ?? "pending" };
  const [order] = await db.insert(salesOrdersTable).values(data as any).returning();
  return res.status(201).json({ ...order, totalAmount: parseFloat(order.totalAmount ?? "0"), createdAt: order.createdAt?.toISOString() });
});

router.get("/:id", async (req, res) => {
  const parsed = GetSalesOrderParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) return res.status(400).json({ error: "Invalid id" });
  const rows = await db.select({ order: salesOrdersTable, custName: customersTable.name }).from(salesOrdersTable).leftJoin(customersTable, eq(salesOrdersTable.customerId, customersTable.id)).where(eq(salesOrdersTable.id, parsed.data.id));
  if (!rows.length) return res.status(404).json({ error: "Not found" });
  const r = rows[0];
  return res.json({ ...r.order, totalAmount: parseFloat(r.order.totalAmount ?? "0"), customerName: r.custName, createdAt: r.order.createdAt?.toISOString() });
});

router.patch("/:id", async (req, res) => {
  const idParsed = UpdateSalesOrderParams.safeParse({ id: Number(req.params.id) });
  if (!idParsed.success) return res.status(400).json({ error: "Invalid id" });
  const parsed = UpdateSalesOrderBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid body" });
  const [order] = await db.update(salesOrdersTable).set(parsed.data as any).where(eq(salesOrdersTable.id, idParsed.data.id)).returning();
  if (!order) return res.status(404).json({ error: "Not found" });
  return res.json({ ...order, totalAmount: parseFloat(order.totalAmount ?? "0"), createdAt: order.createdAt?.toISOString() });
});

export default router;
