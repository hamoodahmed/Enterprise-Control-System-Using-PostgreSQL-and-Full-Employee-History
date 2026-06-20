import { useListInvoices, getListInvoicesQueryKey } from "@workspace/api-client-react";
import { Table, Body, Cell, Head, Header, Row } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

export default function Invoices() {
  const { data: invoices, isLoading } = useListInvoices(
    {},
    { query: { queryKey: getListInvoicesQueryKey({}) } }
  );

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Invoices</h1>
      <div className="bg-card rounded-lg border shadow-sm overflow-hidden">
        <Table>
          <Header>
            <Row>
              <Head>Invoice #</Head>
              <Head>Customer</Head>
              <Head>Due Date</Head>
              <Head>Amount</Head>
              <Head>Status</Head>
            </Row>
          </Header>
          <Body>
            {isLoading ? (
              <Row><Cell colSpan={5}><Skeleton className="h-10 w-full" /></Cell></Row>
            ) : (
              invoices?.map(invoice => (
                <Row key={invoice.id}>
                  <Cell className="font-medium font-mono text-sm">{invoice.invoiceNumber}</Cell>
                  <Cell>{invoice.customerName}</Cell>
                  <Cell>{invoice.dueDate}</Cell>
                  <Cell>${invoice.totalAmount.toLocaleString()}</Cell>
                  <Cell>
                    <Badge variant={
                      invoice.status === 'Paid' ? 'default' : 
                      invoice.status === 'Overdue' ? 'destructive' : 'secondary'
                    } className={invoice.status === 'Paid' ? 'bg-emerald-500 hover:bg-emerald-600' : ''}>
                      {invoice.status}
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
