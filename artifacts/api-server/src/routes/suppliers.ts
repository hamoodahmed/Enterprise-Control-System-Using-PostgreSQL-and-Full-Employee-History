import { Router } from "express";
import { db } from "@workspace/db";
import { suppliersTable } from "@workspace/db";
import { eq, ilike } from "drizzle-orm";
import { CreateSupplierBody, UpdateSupplierBody, GetSupplierParams, UpdateSupplierParams, DeleteSupplierParams, ListSuppliersQueryParams } from "@workspace/api-zod";

const router = Router();

router.get("/", async (req, res) => {
  const parsed = ListSuppliersQueryParams.safeParse(req.query);
  const qp = parsed.success ? parsed.data : {};
  const rows = await db.select().from(suppliersTable)
    .where(qp.search ? ilike(suppliersTable.name, `%${qp.search}%`) : undefined)
    .orderBy(suppliersTable.name);
  return res.json(rows.map(r => ({ ...r, createdAt: r.createdAt?.toISOString() })));
});

router.post("/", async (req, res) => {
  const parsed = CreateSupplierBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid body" });
  const [sup] = await db.insert(suppliersTable).values(parsed.data as any).returning();
  return res.status(201).json({ ...sup, createdAt: sup.createdAt?.toISOString() });
});

router.get("/:id", async (req, res) => {
  const parsed = GetSupplierParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) return res.status(400).json({ error: "Invalid id" });
  const [sup] = await db.select().from(suppliersTable).where(eq(suppliersTable.id, parsed.data.id));
  if (!sup) return res.status(404).json({ error: "Not found" });
  return res.json({ ...sup, createdAt: sup.createdAt?.toISOString() });
});

router.patch("/:id", async (req, res) => {
  const idParsed = UpdateSupplierParams.safeParse({ id: Number(req.params.id) });
  if (!idParsed.success) return res.status(400).json({ error: "Invalid id" });
  const parsed = UpdateSupplierBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid body" });
  const [sup] = await db.update(suppliersTable).set(parsed.data).where(eq(suppliersTable.id, idParsed.data.id)).returning();
  if (!sup) return res.status(404).json({ error: "Not found" });
  return res.json({ ...sup, createdAt: sup.createdAt?.toISOString() });
});

router.delete("/:id", async (req, res) => {
  const parsed = DeleteSupplierParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) return res.status(400).json({ error: "Invalid id" });
  await db.delete(suppliersTable).where(eq(suppliersTable.id, parsed.data.id));
  return res.status(204).send();
});

export default router;
