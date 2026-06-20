import { Router } from "express";
import { db } from "@workspace/db";
import { payrollTable, employeesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { CreatePayrollBody, GetPayrollParams, ListPayrollQueryParams } from "@workspace/api-zod";

const router = Router();

router.get("/", async (req, res) => {
  const parsed = ListPayrollQueryParams.safeParse(req.query);
  const qp = parsed.success ? parsed.data : {};
  const conditions = [];
  if (qp.month) conditions.push(eq(payrollTable.month, qp.month));
  if (qp.employeeId) conditions.push(eq(payrollTable.employeeId, qp.employeeId));

  const rows = await db
    .select({ pay: payrollTable, empFirst: employeesTable.firstName, empLast: employeesTable.lastName })
    .from(payrollTable)
    .leftJoin(employeesTable, eq(payrollTable.employeeId, employeesTable.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(payrollTable.month);

  return res.json(rows.map(r => ({
    ...r.pay,
    basicSalary: parseFloat(r.pay.basicSalary ?? "0"),
    allowances: r.pay.allowances ? parseFloat(r.pay.allowances) : null,
    deductions: r.pay.deductions ? parseFloat(r.pay.deductions) : null,
    netSalary: parseFloat(r.pay.netSalary ?? "0"),
    employeeName: r.empFirst ? `${r.empFirst} ${r.empLast}` : null,
    processedAt: r.pay.processedAt?.toISOString() ?? null,
  })));
});

router.post("/", async (req, res) => {
  const parsed = CreatePayrollBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid body" });
  const { basicSalary, allowances = 0, deductions = 0, ...rest } = parsed.data;
  const netSalary = basicSalary + allowances - deductions;
  const data = {
    ...rest,
    basicSalary: String(basicSalary),
    allowances: String(allowances),
    deductions: String(deductions),
    netSalary: String(netSalary),
    status: "processed",
    processedAt: new Date(),
  };
  const [pay] = await db.insert(payrollTable).values(data as any).returning();
  return res.status(201).json({
    ...pay,
    basicSalary: parseFloat(pay.basicSalary ?? "0"),
    allowances: pay.allowances ? parseFloat(pay.allowances) : null,
    deductions: pay.deductions ? parseFloat(pay.deductions) : null,
    netSalary: parseFloat(pay.netSalary ?? "0"),
    processedAt: pay.processedAt?.toISOString() ?? null,
  });
});

router.get("/:id", async (req, res) => {
  const parsed = GetPayrollParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) return res.status(400).json({ error: "Invalid id" });
  const rows = await db
    .select({ pay: payrollTable, empFirst: employeesTable.firstName, empLast: employeesTable.lastName })
    .from(payrollTable)
    .leftJoin(employeesTable, eq(payrollTable.employeeId, employeesTable.id))
    .where(eq(payrollTable.id, parsed.data.id));
  if (!rows.length) return res.status(404).json({ error: "Not found" });
  const r = rows[0];
  return res.json({
    ...r.pay,
    basicSalary: parseFloat(r.pay.basicSalary ?? "0"),
    netSalary: parseFloat(r.pay.netSalary ?? "0"),
    allowances: r.pay.allowances ? parseFloat(r.pay.allowances) : null,
    deductions: r.pay.deductions ? parseFloat(r.pay.deductions) : null,
    employeeName: r.empFirst ? `${r.empFirst} ${r.empLast}` : null,
    processedAt: r.pay.processedAt?.toISOString() ?? null,
  });
});

export default router;
