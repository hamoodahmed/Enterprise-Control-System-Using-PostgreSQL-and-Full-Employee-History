import { useListSuppliers, getListSuppliersQueryKey } from "@workspace/api-client-react";
import { Table, Body, Cell, Head, Header, Row } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";

export default function Suppliers() {
  const { data: suppliers, isLoading } = useListSuppliers(
    {},
    { query: { queryKey: getListSuppliersQueryKey({}) } }
  );

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Suppliers</h1>
      <div className="bg-card rounded-lg border shadow-sm overflow-hidden">
        <Table>
          <Header>
            <Row>
              <Head>Name</Head>
              <Head>Contact</Head>
              <Head>Company</Head>
            </Row>
          </Header>
          <Body>
            {isLoading ? (
              <Row><Cell colSpan={3}><Skeleton className="h-10 w-full" /></Cell></Row>
            ) : (
              suppliers?.map(supplier => (
                <Row key={supplier.id}>
                  <Cell className="font-medium">{supplier.name}</Cell>
                  <Cell>{supplier.email}</Cell>
                  <Cell>{supplier.company}</Cell>
                </Row>
              ))
            )}
          </Body>
        </Table>
      </div>
    </div>
  );
}
