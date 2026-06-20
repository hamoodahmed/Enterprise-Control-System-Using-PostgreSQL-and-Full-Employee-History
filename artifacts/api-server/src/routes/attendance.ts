import { Router } from "express";
import { db } from "@workspace/db";
import { attendanceTable, employeesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { CreateAttendanceBody, UpdateAttendanceBody, UpdateAttendanceParams, ListAttendanceQueryParams } from "@workspace/api-zod";

const router = Router();

router.get("/", async (req, res) => {
  const parsed = ListAttendanceQueryParams.safeParse(req.query);
  const qp = parsed.success ? parsed.data : {};
  const conditions = [];
  if (qp.employeeId) conditions.push(eq(attendanceTable.employeeId, qp.employeeId));
  if (qp.date) conditions.push(eq(attendanceTable.date, qp.date));

  const rows = await db
    .select({ att: attendanceTable, empFirst: employeesTable.firstName, empLast: employeesTable.lastName })
    .from(attendanceTable)
    .leftJoin(employeesTable, eq(attendanceTable.employeeId, employeesTable.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(attendanceTable.date);

  return res.json(rows.map(r => ({
    ...r.att,
    employeeName: r.empFirst ? `${r.empFirst} ${r.empLast}` : null,
    hoursWorked: r.att.hoursWorked ? parseFloat(r.att.hoursWorked) : null,
  })));
});

router.post("/", async (req, res) => {
  const parsed = CreateAttendanceBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid body" });
  const [att] = await db.insert(attendanceTable).values(parsed.data as any).returning();
  return res.status(201).json({ ...att, hoursWorked: att.hoursWorked ? parseFloat(att.hoursWorked) : null });
});

router.patch("/:id", async (req, res) => {
  const idParsed = UpdateAttendanceParams.safeParse({ id: Number(req.params.id) });
  if (!idParsed.success) return res.status(400).json({ error: "Invalid id" });
  const parsed = UpdateAttendanceBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid body" });
  const [att] = await db.update(attendanceTable).set(parsed.data as any).where(eq(attendanceTable.id, idParsed.data.id)).returning();
  if (!att) return res.status(404).json({ error: "Not found" });
  return res.json({ ...att, hoursWorked: att.hoursWorked ? parseFloat(att.hoursWorked) : null });
});

export default router;
