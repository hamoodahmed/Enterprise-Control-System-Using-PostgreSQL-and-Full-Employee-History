import { useListLeads, getListLeadsQueryKey } from "@workspace/api-client-react";
import { Table, Body, Cell, Head, Header, Row } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

export default function Crm() {
  const { data: leads, isLoading } = useListLeads(
    {},
    { query: { queryKey: getListLeadsQueryKey({}) } }
  );

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">CRM Leads</h1>
      <div className="bg-card rounded-lg border shadow-sm overflow-hidden">
        <Table>
          <Header>
            <Row>
              <Head>Name</Head>
              <Head>Company</Head>
              <Head>Value</Head>
              <Head>Status</Head>
            </Row>
          </Header>
          <Body>
            {isLoading ? (
              <Row><Cell colSpan={4}><Skeleton className="h-10 w-full" /></Cell></Row>
            ) : (
              leads?.map(lead => (
                <Row key={lead.id}>
                  <Cell className="font-medium">{lead.name}</Cell>
                  <Cell>{lead.company}</Cell>
                  <Cell>{lead.value ? `$${lead.value.toLocaleString()}` : '-'}</Cell>
                  <Cell>
                    <Badge>{lead.status}</Badge>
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
