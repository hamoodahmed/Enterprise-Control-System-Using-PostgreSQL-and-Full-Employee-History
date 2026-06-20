import { useListTickets, getListTicketsQueryKey } from "@workspace/api-client-react";
import { Table, Body, Cell, Head, Header, Row } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

export default function Helpdesk() {
  const { data: tickets, isLoading } = useListTickets(
    {},
    { query: { queryKey: getListTicketsQueryKey({}) } }
  );

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Helpdesk</h1>
      <div className="bg-card rounded-lg border shadow-sm overflow-hidden">
        <Table>
          <Header>
            <Row>
              <Head>Ticket</Head>
              <Head>Category</Head>
              <Head>Assignee</Head>
              <Head>Status</Head>
              <Head>Priority</Head>
            </Row>
          </Header>
          <Body>
            {isLoading ? (
              <Row><Cell colSpan={5}><Skeleton className="h-10 w-full" /></Cell></Row>
            ) : (
              tickets?.map(ticket => (
                <Row key={ticket.id}>
                  <Cell className="font-medium">{ticket.title}</Cell>
                  <Cell>{ticket.category}</Cell>
                  <Cell>{ticket.assigneeName || 'Unassigned'}</Cell>
                  <Cell><Badge variant="outline">{ticket.status}</Badge></Cell>
                  <Cell>
                    <Badge variant={ticket.priority === 'High' ? 'destructive' : 'secondary'}>
                      {ticket.priority}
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
