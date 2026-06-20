import { useState } from "react";
import { 
  useListEmployees, 
  getListEmployeesQueryKey,
  useDeleteEmployee
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Plus, Search, Filter, MoreHorizontal, Pencil, Trash2, Mail, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  Body,
  Cell,
  Head,
  Header,
  Row,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";

export default function Employees() {
  const [search, setSearch] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const { data: employees, isLoading } = useListEmployees(
    { search: search || undefined },
    { query: { queryKey: getListEmployeesQueryKey({ search: search || undefined }) } }
  );

  const deleteMutation = useDeleteEmployee();

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this employee?")) return;
    
    try {
      await deleteMutation.mutateAsync({ id });
      queryClient.invalidateQueries({ queryKey: getListEmployeesQueryKey({}) });
      toast({ title: "Employee deleted successfully" });
    } catch (error) {
      toast({ variant: "destructive", title: "Failed to delete employee" });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Employees</h1>
          <p className="text-muted-foreground mt-1">Manage personnel records and access.</p>
        </div>
        <Button className="shrink-0 gap-2">
          <Plus className="h-4 w-4" />
          Add Employee
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-4 bg-card p-4 rounded-lg border shadow-sm">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search by name, email, or ID..." 
            className="pl-9 bg-background"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Button variant="outline" className="gap-2 shrink-0">
          <Filter className="h-4 w-4" />
          Filters
        </Button>
      </div>

      <div className="bg-card rounded-lg border shadow-sm overflow-hidden">
        <Table>
          <Header>
            <Row>
              <Head>Employee</Head>
              <Head>Contact</Head>
              <Head>Department</Head>
              <Head>Status</Head>
              <Head className="text-right">Actions</Head>
            </Row>
          </Header>
          <Body>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <Row key={i}>
                  <Cell><Skeleton className="h-10 w-full max-w-[200px]" /></Cell>
                  <Cell><Skeleton className="h-8 w-32" /></Cell>
                  <Cell><Skeleton className="h-6 w-24" /></Cell>
                  <Cell><Skeleton className="h-6 w-16" /></Cell>
                  <Cell><Skeleton className="h-8 w-8 ml-auto" /></Cell>
                </Row>
              ))
            ) : employees?.length === 0 ? (
              <Row>
                <Cell colSpan={5} className="text-center py-12 text-muted-foreground">
                  No employees found.
                </Cell>
              </Row>
            ) : (
              employees?.map((employee) => (
                <Row key={employee.id}>
                  <Cell>
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarImage src={employee.avatarUrl || undefined} />
                        <AvatarFallback className="bg-primary/10 text-primary">
                          {employee.firstName[0]}{employee.lastName[0]}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium text-foreground">
                          {employee.firstName} {employee.lastName}
                        </div>
                        <div className="text-xs text-muted-foreground">{employee.employeeCode}</div>
                      </div>
                    </div>
                  </Cell>
                  <Cell>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-sm">
                        <Mail className="h-3 w-3 text-muted-foreground" />
                        {employee.email}
                      </div>
                      {employee.phone && (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Phone className="h-3 w-3" />
                          {employee.phone}
                        </div>
                      )}
                    </div>
                  </Cell>
                  <Cell>
                    <div className="font-medium">{employee.departmentName || "Unassigned"}</div>
                    <div className="text-xs text-muted-foreground">{employee.designation}</div>
                  </Cell>
                  <Cell>
                    <Badge variant={employee.status === 'Active' ? 'default' : 'secondary'} 
                           className={employee.status === 'Active' ? 'bg-emerald-500 hover:bg-emerald-600' : ''}>
                      {employee.status}
                    </Badge>
                  </Cell>
                  <Cell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                          <span className="sr-only">Open menu</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem className="cursor-pointer">
                          <Pencil className="mr-2 h-4 w-4" /> Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          className="cursor-pointer text-destructive focus:text-destructive"
                          onClick={() => handleDelete(employee.id)}
                        >
                          <Trash2 className="mr-2 h-4 w-4" /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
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
