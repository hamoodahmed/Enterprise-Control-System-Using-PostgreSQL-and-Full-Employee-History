import { Router } from "express";
import { db } from "@workspace/db";
import { customersTable } from "@workspace/db";
import { eq, ilike } from "drizzle-orm";
import {
  CreateCustomerBody, UpdateCustomerBody, GetCustomerParams,
  UpdateCustomerParams, DeleteCustomerParams, ListCustomersQueryParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/", async (req, res) => {
  const parsed = ListCustomersQueryParams.safeParse(req.query);
  const qp = parsed.success ? parsed.data : {};
  const rows = await db.select().from(customersTable)
    .where(qp.search ? ilike(customersTable.name, `%${qp.search}%`) : undefined)
    .orderBy(customersTable.name);
  return res.json(rows.map(r => ({ ...r, totalSpent: r.totalSpent ? parseFloat(r.totalSpent) : null, createdAt: r.createdAt?.toISOString() })));
});

router.post("/", async (req, res) => {
  const parsed = CreateCustomerBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid body" });
  const [cust] = await db.insert(customersTable).values(parsed.data as any).returning();
  return res.status(201).json({ ...cust, totalSpent: cust.totalSpent ? parseFloat(cust.totalSpent) : null, createdAt: cust.createdAt?.toISOString() });
});

router.get("/:id", async (req, res) => {
  const parsed = GetCustomerParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) return res.status(400).json({ error: "Invalid id" });
  const [cust] = await db.select().from(customersTable).where(eq(customersTable.id, parsed.data.id));
  if (!cust) return res.status(404).json({ error: "Not found" });
  return res.json({ ...cust, totalSpent: cust.totalSpent ? parseFloat(cust.totalSpent) : null, createdAt: cust.createdAt?.toISOString() });
});

router.patch("/:id", async (req, res) => {
  const idParsed = UpdateCustomerParams.safeParse({ id: Number(req.params.id) });
  if (!idParsed.success) return res.status(400).json({ error: "Invalid id" });
  const parsed = UpdateCustomerBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid body" });
  const [cust] = await db.update(customersTable).set(parsed.data).where(eq(customersTable.id, idParsed.data.id)).returning();
  if (!cust) return res.status(404).json({ error: "Not found" });
  return res.json({ ...cust, totalSpent: cust.totalSpent ? parseFloat(cust.totalSpent) : null, createdAt: cust.createdAt?.toISOString() });
});

router.delete("/:id", async (req, res) => {
  const parsed = DeleteCustomerParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) return res.status(400).json({ error: "Invalid id" });
  await db.delete(customersTable).where(eq(customersTable.id, parsed.data.id));
  return res.status(204).send();
});

export default router;
