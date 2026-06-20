import { Router } from "express";
import { db } from "@workspace/db";
import { productsTable, productCategoriesTable } from "@workspace/db";
import { eq, ilike, and, sql, lte } from "drizzle-orm";
import {
  CreateProductBody, UpdateProductBody, GetProductParams,
  UpdateProductParams, DeleteProductParams, ListProductsQueryParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/stats", async (_req, res) => {
  const [total] = await db.select({ count: sql<number>`count(*)::int` }).from(productsTable);
  const [lowStock] = await db.select({ count: sql<number>`count(*)::int` }).from(productsTable).where(sql`${productsTable.stockQuantity} <= coalesce(${productsTable.minStockLevel}, 10)`);
  const [value] = await db.select({ total: sql<number>`coalesce(sum(price::numeric * stock_quantity), 0)::float` }).from(productsTable);
  const [cats] = await db.select({ count: sql<number>`count(*)::int` }).from(productCategoriesTable);
  return res.json({ totalProducts: total?.count ?? 0, lowStockCount: lowStock?.count ?? 0, totalValue: value?.total ?? 0, categories: cats?.count ?? 0 });
});

router.get("/", async (req, res) => {
  const parsed = ListProductsQueryParams.safeParse(req.query);
  const qp = parsed.success ? parsed.data : {};
  const conditions = [];
  if (qp.categoryId) conditions.push(eq(productsTable.categoryId, qp.categoryId));
  if (qp.search) conditions.push(ilike(productsTable.name, `%${qp.search}%`));
  if (qp.lowStock) conditions.push(sql`${productsTable.stockQuantity} <= coalesce(${productsTable.minStockLevel}, 10)`);

  const rows = await db
    .select({ prod: productsTable, catName: productCategoriesTable.name })
    .from(productsTable)
    .leftJoin(productCategoriesTable, eq(productsTable.categoryId, productCategoriesTable.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(productsTable.name);

  return res.json(rows.map(r => ({
    ...r.prod,
    price: parseFloat(r.prod.price ?? "0"),
    costPrice: r.prod.costPrice ? parseFloat(r.prod.costPrice) : null,
    categoryName: r.catName,
    createdAt: r.prod.createdAt?.toISOString() ?? new Date().toISOString(),
  })));
});

router.post("/", async (req, res) => {
  const parsed = CreateProductBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid body" });
  const data = { ...parsed.data, price: String(parsed.data.price), costPrice: parsed.data.costPrice != null ? String(parsed.data.costPrice) : null };
  const [prod] = await db.insert(productsTable).values(data as any).returning();
  return res.status(201).json({ ...prod, price: parseFloat(prod.price ?? "0"), costPrice: prod.costPrice ? parseFloat(prod.costPrice) : null, createdAt: prod.createdAt?.toISOString() });
});

router.get("/:id", async (req, res) => {
  const parsed = GetProductParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) return res.status(400).json({ error: "Invalid id" });
  const rows = await db.select({ prod: productsTable, catName: productCategoriesTable.name }).from(productsTable).leftJoin(productCategoriesTable, eq(productsTable.categoryId, productCategoriesTable.id)).where(eq(productsTable.id, parsed.data.id));
  if (!rows.length) return res.status(404).json({ error: "Not found" });
  const r = rows[0];
  return res.json({ ...r.prod, price: parseFloat(r.prod.price ?? "0"), costPrice: r.prod.costPrice ? parseFloat(r.prod.costPrice) : null, categoryName: r.catName, createdAt: r.prod.createdAt?.toISOString() });
});

router.patch("/:id", async (req, res) => {
  const idParsed = UpdateProductParams.safeParse({ id: Number(req.params.id) });
  if (!idParsed.success) return res.status(400).json({ error: "Invalid id" });
  const parsed = UpdateProductBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid body" });
  const data = { ...parsed.data, ...(parsed.data.price != null ? { price: String(parsed.data.price) } : {}), ...(parsed.data.costPrice != null ? { costPrice: String(parsed.data.costPrice) } : {}) };
  const [prod] = await db.update(productsTable).set(data as any).where(eq(productsTable.id, idParsed.data.id)).returning();
  if (!prod) return res.status(404).json({ error: "Not found" });
  return res.json({ ...prod, price: parseFloat(prod.price ?? "0"), costPrice: prod.costPrice ? parseFloat(prod.costPrice) : null, createdAt: prod.createdAt?.toISOString() });
});

router.delete("/:id", async (req, res) => {
  const parsed = DeleteProductParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) return res.status(400).json({ error: "Invalid id" });
  await db.delete(productsTable).where(eq(productsTable.id, parsed.data.id));
  return res.status(204).send();
});

export default router;
