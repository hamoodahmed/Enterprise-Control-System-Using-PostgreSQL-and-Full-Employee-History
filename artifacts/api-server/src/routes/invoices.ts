import { Router } from "express";
import { db } from "@workspace/db";
import { invoicesTable, customersTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { CreateInvoiceBody, UpdateInvoiceBody, GetInvoiceParams, UpdateInvoiceParams, ListInvoicesQueryParams } from "@workspace/api-zod";

const router = Router();

let invSeq = 1000;

router.get("/", async (req, res) => {
  const parsed = ListInvoicesQueryParams.safeParse(req.query);
  const qp = parsed.success ? parsed.data : {};
  const conditions = [];
  if (qp.status) conditions.push(eq(invoicesTable.status, qp.status));
  if (qp.customerId) conditions.push(eq(invoicesTable.customerId, qp.customerId));

  const rows = await db
    .select({ inv: invoicesTable, custName: customersTable.name })
    .from(invoicesTable)
    .leftJoin(customersTable, eq(invoicesTable.customerId, customersTable.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(invoicesTable.createdAt);

  return res.json(rows.map(r => ({
    ...r.inv,
    subtotal: parseFloat(r.inv.subtotal ?? "0"),
    taxAmount: r.inv.taxAmount ? parseFloat(r.inv.taxAmount) : null,
    totalAmount: parseFloat(r.inv.totalAmount ?? "0"),
    paidAmount: r.inv.paidAmount ? parseFloat(r.inv.paidAmount) : null,
    customerName: r.custName,
    createdAt: r.inv.createdAt?.toISOString() ?? new Date().toISOString(),
  })));
});

router.post("/", async (req, res) => {
  const parsed = CreateInvoiceBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid body" });
  invSeq++;
  const data = {
    ...parsed.data,
    subtotal: String(parsed.data.subtotal ?? 0),
    taxAmount: parsed.data.taxAmount != null ? String(parsed.data.taxAmount) : null,
    totalAmount: String(parsed.data.totalAmount),
    invoiceNumber: `INV-${invSeq}`,
    status: "draft",
  };
  const [inv] = await db.insert(invoicesTable).values(data as any).returning();
  return res.status(201).json({ ...inv, totalAmount: parseFloat(inv.totalAmount ?? "0"), subtotal: parseFloat(inv.subtotal ?? "0"), createdAt: inv.createdAt?.toISOString() });
});

router.get("/:id", async (req, res) => {
  const parsed = GetInvoiceParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) return res.status(400).json({ error: "Invalid id" });
  const rows = await db.select({ inv: invoicesTable, custName: customersTable.name }).from(invoicesTable).leftJoin(customersTable, eq(invoicesTable.customerId, customersTable.id)).where(eq(invoicesTable.id, parsed.data.id));
  if (!rows.length) return res.status(404).json({ error: "Not found" });
  const r = rows[0];
  return res.json({ ...r.inv, totalAmount: parseFloat(r.inv.totalAmount ?? "0"), subtotal: parseFloat(r.inv.subtotal ?? "0"), customerName: r.custName, createdAt: r.inv.createdAt?.toISOString() });
});

router.patch("/:id", async (req, res) => {
  const idParsed = UpdateInvoiceParams.safeParse({ id: Number(req.params.id) });
  if (!idParsed.success) return res.status(400).json({ error: "Invalid id" });
  const parsed = UpdateInvoiceBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid body" });
  const data = { ...parsed.data, ...(parsed.data.paidAmount != null ? { paidAmount: String(parsed.data.paidAmount) } : {}) };
  const [inv] = await db.update(invoicesTable).set(data as any).where(eq(invoicesTable.id, idParsed.data.id)).returning();
  if (!inv) return res.status(404).json({ error: "Not found" });
  return res.json({ ...inv, totalAmount: parseFloat(inv.totalAmount ?? "0"), subtotal: parseFloat(inv.subtotal ?? "0"), createdAt: inv.createdAt?.toISOString() });
});

export default router;
