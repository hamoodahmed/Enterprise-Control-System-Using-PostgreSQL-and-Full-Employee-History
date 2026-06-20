import { useParams } from "wouter";
import { useGetEmployee, getGetEmployeeQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function EmployeeDetail() {
  const { id } = useParams();
  
  const { data: employee, isLoading } = useGetEmployee(Number(id), {
    query: {
      enabled: !!id,
      queryKey: getGetEmployeeQueryKey(Number(id))
    }
  });

  if (isLoading) return <div className="space-y-4"><Skeleton className="h-10 w-48" /><Skeleton className="h-[400px] w-full" /></div>;
  if (!employee) return <div>Employee not found</div>;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Employee Details</h1>
      <Card>
        <CardHeader>
          <CardTitle>{employee.firstName} {employee.lastName}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Email</p>
              <p>{employee.email}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Department</p>
              <p>{employee.departmentName || "N/A"}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Status</p>
              <p>{employee.status}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
