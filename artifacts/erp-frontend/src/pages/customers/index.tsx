import { useListCustomers, getListCustomersQueryKey } from "@workspace/api-client-react";
import { Table, Body, Cell, Head, Header, Row } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";

export default function Customers() {
  const { data: customers, isLoading } = useListCustomers(
    {},
    { query: { queryKey: getListCustomersQueryKey({}) } }
  );

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Customers</h1>
      <div className="bg-card rounded-lg border shadow-sm overflow-hidden">
        <Table>
          <Header>
            <Row>
              <Head>Name</Head>
              <Head>Company</Head>
              <Head>Email</Head>
              <Head>Orders</Head>
              <Head>Total Spent</Head>
            </Row>
          </Header>
          <Body>
            {isLoading ? (
              <Row><Cell colSpan={5}><Skeleton className="h-10 w-full" /></Cell></Row>
            ) : (
              customers?.map(customer => (
                <Row key={customer.id}>
                  <Cell className="font-medium">{customer.name}</Cell>
                  <Cell>{customer.company || "-"}</Cell>
                  <Cell>{customer.email}</Cell>
                  <Cell>{customer.totalOrders || 0}</Cell>
                  <Cell>${(customer.totalSpent || 0).toLocaleString()}</Cell>
                </Row>
              ))
            )}
          </Body>
        </Table>
      </div>
    </div>
  );
}
