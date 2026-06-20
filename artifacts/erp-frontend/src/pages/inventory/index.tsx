import { useListProducts, getListProductsQueryKey } from "@workspace/api-client-react";
import { Table, Body, Cell, Head, Header, Row } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";

export default function Inventory() {
  const { data: products, isLoading } = useListProducts(
    {},
    { query: { queryKey: getListProductsQueryKey({}) } }
  );

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Inventory</h1>
      
      <div className="bg-card rounded-lg border shadow-sm overflow-hidden">
        <Table>
          <Header>
            <Row>
              <Head>SKU</Head>
              <Head>Product</Head>
              <Head>Category</Head>
              <Head>Price</Head>
              <Head>Stock</Head>
            </Row>
          </Header>
          <Body>
            {isLoading ? (
              <Row><Cell colSpan={5}><Skeleton className="h-10 w-full" /></Cell></Row>
            ) : (
              products?.map(product => (
                <Row key={product.id}>
                  <Cell className="font-mono text-sm">{product.sku}</Cell>
                  <Cell className="font-medium">{product.name}</Cell>
                  <Cell>{product.categoryName}</Cell>
                  <Cell>${product.price.toLocaleString()}</Cell>
                  <Cell>{product.stockQuantity}</Cell>
                </Row>
              ))
            )}
          </Body>
        </Table>
      </div>
    </div>
  );
}
