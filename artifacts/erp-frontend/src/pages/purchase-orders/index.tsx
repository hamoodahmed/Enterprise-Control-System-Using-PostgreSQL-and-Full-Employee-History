import { useListPurchaseOrders, getListPurchaseOrdersQueryKey } from "@workspace/api-client-react";
import { Table, Body, Cell, Head, Header, Row } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

export default function PurchaseOrders() {
  const { data: pos, isLoading } = useListPurchaseOrders(
    {},
    { query: { queryKey: getListPurchaseOrdersQueryKey({}) } }
  );

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Purchase Orders</h1>
      <div className="bg-card rounded-lg border shadow-sm overflow-hidden">
        <Table>
          <Header>
            <Row>
              <Head>PO Number</Head>
              <Head>Supplier</Head>
              <Head>Amount</Head>
              <Head>Status</Head>
            </Row>
          </Header>
          <Body>
            {isLoading ? (
              <Row><Cell colSpan={4}><Skeleton className="h-10 w-full" /></Cell></Row>
            ) : (
              pos?.map(po => (
                <Row key={po.id}>
                  <Cell className="font-medium">{po.orderNumber}</Cell>
                  <Cell>{po.supplierName}</Cell>
                  <Cell>${po.totalAmount.toLocaleString()}</Cell>
                  <Cell>
                    <Badge variant="outline">{po.status}</Badge>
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
