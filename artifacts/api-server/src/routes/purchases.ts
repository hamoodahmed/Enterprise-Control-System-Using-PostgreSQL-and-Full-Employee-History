import { Router } from "express";
import { db } from "@workspace/db";
import { purchaseOrdersTable, suppliersTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { CreatePurchaseOrderBody, UpdatePurchaseOrderBody, GetPurchaseOrderParams, UpdatePurchaseOrderParams, ListPurchaseOrdersQueryParams } from "@workspace/api-zod";

const router = Router();

let poSeq = 2000;

router.get("/", async (req, res) => {
  const parsed = ListPurchaseOrdersQueryParams.safeParse(req.query);
  const qp = parsed.success ? parsed.data : {};
  const conditions = [];
  if (qp.status) conditions.push(eq(purchaseOrdersTable.status, qp.status));
  if (qp.supplierId) conditions.push(eq(purchaseOrdersTable.supplierId, qp.supplierId));

  const rows = await db
    .select({ po: purchaseOrdersTable, supName: suppliersTable.name })
    .from(purchaseOrdersTable)
    .leftJoin(suppliersTable, eq(purchaseOrdersTable.supplierId, suppliersTable.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(purchaseOrdersTable.createdAt);

  return res.json(rows.map(r => ({
    ...r.po,
    totalAmount: parseFloat(r.po.totalAmount ?? "0"),
    supplierName: r.supName,
    createdAt: r.po.createdAt?.toISOString() ?? new Date().toISOString(),
  })));
});

router.post("/", async (req, res) => {
  const parsed = CreatePurchaseOrderBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid body" });
  poSeq++;
  const data = { ...parsed.data, totalAmount: String(parsed.data.totalAmount), orderNumber: `PO-${poSeq}`, status: parsed.data.status ?? "pending" };
  const [po] = await db.insert(purchaseOrdersTable).values(data as any).returning();
  return res.status(201).json({ ...po, totalAmount: parseFloat(po.totalAmount ?? "0"), createdAt: po.createdAt?.toISOString() });
});

router.get("/:id", async (req, res) => {
  const parsed = GetPurchaseOrderParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) return res.status(400).json({ error: "Invalid id" });
  const rows = await db.select({ po: purchaseOrdersTable, supName: suppliersTable.name }).from(purchaseOrdersTable).leftJoin(suppliersTable, eq(purchaseOrdersTable.supplierId, suppliersTable.id)).where(eq(purchaseOrdersTable.id, parsed.data.id));
  if (!rows.length) return res.status(404).json({ error: "Not found" });
  const r = rows[0];
  return res.json({ ...r.po, totalAmount: parseFloat(r.po.totalAmount ?? "0"), supplierName: r.supName, createdAt: r.po.createdAt?.toISOString() });
});

router.patch("/:id", async (req, res) => {
  const idParsed = UpdatePurchaseOrderParams.safeParse({ id: Number(req.params.id) });
  if (!idParsed.success) return res.status(400).json({ error: "Invalid id" });
  const parsed = UpdatePurchaseOrderBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid body" });
  const [po] = await db.update(purchaseOrdersTable).set(parsed.data as any).where(eq(purchaseOrdersTable.id, idParsed.data.id)).returning();
  if (!po) return res.status(404).json({ error: "Not found" });
  return res.json({ ...po, totalAmount: parseFloat(po.totalAmount ?? "0"), createdAt: po.createdAt?.toISOString() });
});

export default router;
