import { useListProjects, getListProjectsQueryKey } from "@workspace/api-client-react";
import { Table, Body, Cell, Head, Header, Row } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

export default function Projects() {
  const { data: projects, isLoading } = useListProjects(
    {},
    { query: { queryKey: getListProjectsQueryKey({}) } }
  );

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Projects</h1>
      <div className="bg-card rounded-lg border shadow-sm overflow-hidden">
        <Table>
          <Header>
            <Row>
              <Head>Project Name</Head>
              <Head>Status</Head>
              <Head>Priority</Head>
              <Head className="w-[200px]">Progress</Head>
            </Row>
          </Header>
          <Body>
            {isLoading ? (
              <Row><Cell colSpan={4}><Skeleton className="h-10 w-full" /></Cell></Row>
            ) : (
              projects?.map(project => (
                <Row key={project.id}>
                  <Cell className="font-medium">{project.name}</Cell>
                  <Cell><Badge variant="outline">{project.status}</Badge></Cell>
                  <Cell>{project.priority}</Cell>
                  <Cell>
                    <div className="flex items-center gap-2">
                      <Progress value={project.progress || 0} className="h-2" />
                      <span className="text-xs text-muted-foreground w-8">{project.progress || 0}%</span>
                    </div>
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
