import { useListPayroll, getListPayrollQueryKey } from "@workspace/api-client-react";
import { Table, Body, Cell, Head, Header, Row } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

export default function Payroll() {
  const { data: payroll, isLoading } = useListPayroll(
    {},
    { query: { queryKey: getListPayrollQueryKey({}) } }
  );

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Payroll</h1>
      <div className="bg-card rounded-lg border shadow-sm overflow-hidden">
        <Table>
          <Header>
            <Row>
              <Head>Employee</Head>
              <Head>Month</Head>
              <Head>Basic Salary</Head>
              <Head>Net Salary</Head>
              <Head>Status</Head>
            </Row>
          </Header>
          <Body>
            {isLoading ? (
              <Row><Cell colSpan={5}><Skeleton className="h-10 w-full" /></Cell></Row>
            ) : (
              payroll?.map(record => (
                <Row key={record.id}>
                  <Cell className="font-medium">{record.employeeName}</Cell>
                  <Cell>{record.month}</Cell>
                  <Cell>${record.basicSalary.toLocaleString()}</Cell>
                  <Cell className="font-bold">${record.netSalary.toLocaleString()}</Cell>
                  <Cell>
                    <Badge variant={record.status === 'Paid' ? 'default' : 'secondary'} 
                           className={record.status === 'Paid' ? 'bg-emerald-500 hover:bg-emerald-600' : ''}>
                      {record.status}
                    </Badge>
                  </Cell>
                </Row>
              ))
            )}
          </Body>
        </Table>
      </div>
    </div>
  );
}
