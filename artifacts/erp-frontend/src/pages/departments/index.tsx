import { useListDepartments, getListDepartmentsQueryKey } from "@workspace/api-client-react";
import { Table, Body, Cell, Head, Header, Row } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";

export default function Departments() {
  const { data: departments, isLoading } = useListDepartments(
    {},
    { query: { queryKey: getListDepartmentsQueryKey() } }
  );

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Departments</h1>
      
      <div className="bg-card rounded-lg border shadow-sm overflow-hidden">
        <Table>
          <Header>
            <Row>
              <Head>Name</Head>
              <Head>Description</Head>
              <Head>Employees</Head>
            </Row>
          </Header>
          <Body>
            {isLoading ? (
              <Row><Cell colSpan={3}><Skeleton className="h-10 w-full" /></Cell></Row>
            ) : (
              departments?.map(dept => (
                <Row key={dept.id}>
                  <Cell className="font-medium">{dept.name}</Cell>
                  <Cell>{dept.description}</Cell>
                  <Cell>{dept.employeeCount}</Cell>
                </Row>
              ))
            )}
          </Body>
        </Table>
      </div>
    </div>
  );
}
