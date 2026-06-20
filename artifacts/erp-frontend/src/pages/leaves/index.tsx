import { useListLeaves, getListLeavesQueryKey } from "@workspace/api-client-react";
import { Table, Body, Cell, Head, Header, Row } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";

export default function Leaves() {
  const { data: leaves, isLoading } = useListLeaves(
    {},
    { query: { queryKey: getListLeavesQueryKey({}) } }
  );

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Leave Requests</h1>
      
      <div className="bg-card rounded-lg border shadow-sm overflow-hidden">
        <Table>
          <Header>
            <Row>
              <Head>Employee</Head>
              <Head>Type</Head>
              <Head>Start Date</Head>
              <Head>End Date</Head>
              <Head>Status</Head>
            </Row>
          </Header>
          <Body>
            {isLoading ? (
              <Row><Cell colSpan={5}><Skeleton className="h-10 w-full" /></Cell></Row>
            ) : (
              leaves?.map(leave => (
                <Row key={leave.id}>
                  <Cell className="font-medium">{leave.employeeName}</Cell>
                  <Cell>{leave.leaveType}</Cell>
                  <Cell>{leave.startDate}</Cell>
                  <Cell>{leave.endDate}</Cell>
                  <Cell>{leave.status}</Cell>
                </Row>
              ))
            )}
          </Body>
        </Table>
      </div>
    </div>
  );
}
