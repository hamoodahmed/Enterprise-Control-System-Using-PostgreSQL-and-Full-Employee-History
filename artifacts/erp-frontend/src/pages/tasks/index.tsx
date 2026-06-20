import { useListTasks, getListTasksQueryKey } from "@workspace/api-client-react";
import { Table, Body, Cell, Head, Header, Row } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

export default function Tasks() {
  const { data: tasks, isLoading } = useListTasks(
    {},
    { query: { queryKey: getListTasksQueryKey({}) } }
  );

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Tasks</h1>
      <div className="bg-card rounded-lg border shadow-sm overflow-hidden">
        <Table>
          <Header>
            <Row>
              <Head>Task</Head>
              <Head>Project</Head>
              <Head>Assignee</Head>
              <Head>Status</Head>
            </Row>
          </Header>
          <Body>
            {isLoading ? (
              <Row><Cell colSpan={4}><Skeleton className="h-10 w-full" /></Cell></Row>
            ) : (
              tasks?.map(task => (
                <Row key={task.id}>
                  <Cell className="font-medium">{task.title}</Cell>
                  <Cell>{task.projectName}</Cell>
                  <Cell>{task.assigneeName || 'Unassigned'}</Cell>
                  <Cell><Badge>{task.status}</Badge></Cell>
                </Row>
              ))
            )}
          </Body>
        </Table>
      </div>
    </div>
  );
}
