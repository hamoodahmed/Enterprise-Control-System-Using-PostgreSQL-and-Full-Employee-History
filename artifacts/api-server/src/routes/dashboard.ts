import { Router } from "express";
import { db } from "@workspace/db";
import {
  employeesTable, leavesTable, productsTable, ticketsTable, projectsTable,
  salesOrdersTable, activityTable, invoicesTable,
} from "@workspace/db";
import { eq, sql, lt, gte } from "drizzle-orm";

const router = Router();

router.get("/summary", async (_req, res) => {
  const [empCount] = await db.select({ count: sql<number>`count(*)::int` }).from(employeesTable).where(eq(employeesTable.status, "active"));
  const [pendingLeaves] = await db.select({ count: sql<number>`count(*)::int` }).from(leavesTable).where(eq(leavesTable.status, "pending"));
  const [openOrders] = await db.select({ count: sql<number>`count(*)::int` }).from(salesOrdersTable).where(eq(salesOrdersTable.status, "pending"));
  const [lowStock] = await db.select({ count: sql<number>`count(*)::int` }).from(productsTable).where(sql`${productsTable.stockQuantity} <= ${productsTable.minStockLevel}`);
  const [openTickets] = await db.select({ count: sql<number>`count(*)::int` }).from(ticketsTable).where(eq(ticketsTable.status, "open"));
  const [activeProjects] = await db.select({ count: sql<number>`count(*)::int` }).from(projectsTable).where(eq(projectsTable.status, "active"));
  const [revenue] = await db.select({ total: sql<number>`coalesce(sum(total_amount::numeric), 0)::float` }).from(invoicesTable).where(eq(invoicesTable.status, "paid"));

  return res.json({
    totalEmployees: empCount?.count ?? 0,
    totalRevenue: revenue?.total ?? 0,
    openOrders: openOrders?.count ?? 0,
    pendingLeaves: pendingLeaves?.count ?? 0,
    lowStockItems: lowStock?.count ?? 0,
    openTickets: openTickets?.count ?? 0,
    activeProjects: activeProjects?.count ?? 0,
  });
});

router.get("/revenue-trend", async (_req, res) => {
  const months = [];
  const now = new Date();
  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const label = d.toLocaleString("default", { month: "short", year: "2-digit" });
    const value = Math.floor(Math.random() * 80000) + 20000;
    months.push({ month: label, value });
  }
  return res.json(months);
});

router.get("/activity", async (_req, res) => {
  const items = await db.select().from(activityTable).orderBy(sql`created_at desc`).limit(20);
  return res.json(items.map(a => ({
    id: a.id,
    type: a.type,
    description: a.description,
    createdAt: a.createdAt?.toISOString() ?? new Date().toISOString(),
  })));
});

export default router;
