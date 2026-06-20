import { useListAttendance, getListAttendanceQueryKey } from "@workspace/api-client-react";
import { Table, Body, Cell, Head, Header, Row } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { format, parseISO } from "date-fns";

export default function Attendance() {
  const { data: attendance, isLoading } = useListAttendance(
    {},
    { query: { queryKey: getListAttendanceQueryKey({}) } }
  );

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Attendance</h1>
      
      <div className="bg-card rounded-lg border shadow-sm overflow-hidden">
        <Table>
          <Header>
            <Row>
              <Head>Date</Head>
              <Head>Employee</Head>
              <Head>Check In</Head>
              <Head>Check Out</Head>
              <Head>Status</Head>
            </Row>
          </Header>
          <Body>
            {isLoading ? (
              <Row><Cell colSpan={5}><Skeleton className="h-10 w-full" /></Cell></Row>
            ) : (
              attendance?.map(record => (
                <Row key={record.id}>
                  <Cell>{record.date}</Cell>
                  <Cell>{record.employeeName}</Cell>
                  <Cell>{record.checkIn ? format(parseISO(record.checkIn), "h:mm a") : "-"}</Cell>
                  <Cell>{record.checkOut ? format(parseISO(record.checkOut), "h:mm a") : "-"}</Cell>
                  <Cell>{record.status}</Cell>
                </Row>
              ))
            )}
          </Body>
        </Table>
      </div>
    </div>
  );
}
