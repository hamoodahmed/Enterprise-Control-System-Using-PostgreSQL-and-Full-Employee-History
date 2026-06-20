import { useListSalesOrders, getListSalesOrdersQueryKey } from "@workspace/api-client-react";
import { Table, Body, Cell, Head, Header, Row } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

export default function Sales() {
  const { data: sales, isLoading } = useListSalesOrders(
    {},
    { query: { queryKey: getListSalesOrdersQueryKey({}) } }
  );

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Sales Orders</h1>
      <div className="bg-card rounded-lg border shadow-sm overflow-hidden">
        <Table>
          <Header>
            <Row>
              <Head>Order #</Head>
              <Head>Customer</Head>
              <Head>Date</Head>
              <Head>Total</Head>
              <Head>Status</Head>
            </Row>
          </Header>
          <Body>
            {isLoading ? (
              <Row><Cell colSpan={5}><Skeleton className="h-10 w-full" /></Cell></Row>
            ) : (
              sales?.map(order => (
                <Row key={order.id}>
                  <Cell className="font-medium font-mono text-sm">{order.orderNumber}</Cell>
                  <Cell>{order.customerName}</Cell>
                  <Cell>{order.orderDate}</Cell>
                  <Cell>${order.totalAmount.toLocaleString()}</Cell>
                  <Cell><Badge variant="outline">{order.status}</Badge></Cell>
                </Row>
              ))
            )}
          </Body>
        </Table>
      </div>
    </div>
  );
}
