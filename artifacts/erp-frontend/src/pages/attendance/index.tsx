import { useState } from "react";
import { useListAttendance } from "@workspace/api-client-react";
import { Table, Body, Cell, Head, Header, Row } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar, CheckCircle2, XCircle, Clock, AlertCircle, Search } from "lucide-react";

/** Convert "09:00" → "9:00 AM", "18:30" → "6:30 PM" */
function formatTime(time: string | null | undefined): string {
  if (!time) return "-";
  const [hourStr, minuteStr] = time.split(":");
  const hour = parseInt(hourStr, 10);
  const minute = minuteStr ?? "00";
  if (isNaN(hour)) return time;
  const period = hour >= 12 ? "PM" : "AM";
  const displayHour = hour % 12 === 0 ? 12 : hour % 12;
  return `${displayHour}:${minute} ${period}`;
}

const STATUS_STYLES: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  present:  { label: "Present",  variant: "default" },
  absent:   { label: "Absent",   variant: "destructive" },
  late:     { label: "Late",     variant: "secondary" },
  half_day: { label: "Half Day", variant: "outline" },
};

export default function Attendance() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const { data: attendance = [], isLoading } = useListAttendance({});

  const filtered = attendance.filter((r) => {
    const matchesSearch =
      !search ||
      (r.employeeName ?? "").toLowerCase().includes(search.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || r.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Summary stats
  const total   = attendance.length;
  const present = attendance.filter((r) => r.status === "present").length;
  const absent  = attendance.filter((r) => r.status === "absent").length;
  const late    = attendance.filter((r) => r.status === "late").length;

  const statCards = [
    { label: "Total Records",  value: total,   icon: Calendar,      color: "text-blue-500"  },
    { label: "Present",        value: present, icon: CheckCircle2,  color: "text-green-500" },
    { label: "Absent",         value: absent,  icon: XCircle,       color: "text-red-500"   },
    { label: "Late",           value: late,    icon: AlertCircle,   color: "text-yellow-500"},
  ];

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Attendance</h1>
          <p className="text-muted-foreground mt-1">Track and manage employee attendance records</p>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {statCards.map((s) => (
          <div key={s.label} className="bg-card rounded-lg border shadow-sm p-4 flex items-center gap-4">
            <s.icon className={`h-8 w-8 ${s.color} shrink-0`} />
            <div>
              <p className="text-2xl font-bold">{s.value}</p>
              <p className="text-xs text-muted-foreground">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search employee…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="All statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="present">Present</SelectItem>
            <SelectItem value="absent">Absent</SelectItem>
            <SelectItem value="late">Late</SelectItem>
            <SelectItem value="half_day">Half Day</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div className="bg-card rounded-lg border shadow-sm overflow-hidden">
        <Table>
          <Header>
            <Row>
              <Head>Date</Head>
              <Head>Employee</Head>
              <Head>Check In</Head>
              <Head>Check Out</Head>
              <Head>Hours Worked</Head>
              <Head>Status</Head>
            </Row>
          </Header>
          <Body>
            {isLoading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <Row key={i}>
                  {Array.from({ length: 6 }).map((__, j) => (
                    <Cell key={j}><Skeleton className="h-5 w-full" /></Cell>
                  ))}
                </Row>
              ))
            ) : filtered.length === 0 ? (
              <Row>
                <Cell colSpan={6} className="text-center py-12 text-muted-foreground">
                  <Clock className="mx-auto h-10 w-10 mb-2 opacity-30" />
                  No attendance records found
                </Cell>
              </Row>
            ) : (
              filtered.map((record) => {
                const style = STATUS_STYLES[record.status ?? "present"] ?? STATUS_STYLES.present;
                return (
                  <Row key={record.id}>
                    <Cell className="font-mono text-sm">{record.date}</Cell>
                    <Cell className="font-medium">{record.employeeName ?? "—"}</Cell>
                    <Cell>{formatTime(record.checkIn)}</Cell>
                    <Cell>{formatTime(record.checkOut)}</Cell>
                    <Cell>
                      {record.hoursWorked != null
                        ? `${Number(record.hoursWorked).toFixed(1)} hrs`
                        : "—"}
                    </Cell>
                    <Cell>
                      <Badge variant={style.variant}>{style.label}</Badge>
                    </Cell>
                  </Row>
                );
              })
            )}
          </Body>
        </Table>

        {/* Row count footer */}
        {!isLoading && (
          <div className="px-4 py-2 border-t text-xs text-muted-foreground">
            Showing {filtered.length} of {total} records
          </div>
        )}
      </div>
    </div>
  );
}
