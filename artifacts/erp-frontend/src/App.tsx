import { Switch, Route, Redirect, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { AuthProvider, useAuth } from "@/lib/auth";

import AppLayout from "@/components/layout/app-layout";
import Login from "@/pages/login";
import Dashboard from "@/pages/dashboard";
import Employees from "@/pages/employees";
import EmployeeDetail from "@/pages/employees/[id]";
import Departments from "@/pages/departments";
import Attendance from "@/pages/attendance";
import Leaves from "@/pages/leaves";
import Payroll from "@/pages/payroll";
import Inventory from "@/pages/inventory";
import Customers from "@/pages/customers";
import Sales from "@/pages/sales";
import Invoices from "@/pages/invoices";
import Suppliers from "@/pages/suppliers";
import PurchaseOrders from "@/pages/purchase-orders";
import Crm from "@/pages/crm";
import Projects from "@/pages/projects";
import Tasks from "@/pages/tasks";
import Helpdesk from "@/pages/helpdesk";
import Settings from "@/pages/settings";

const queryClient = new QueryClient();

function ProtectedRoute({ component: Component, ...rest }: any) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Redirect to="/login" />;
  }

  return (
    <AppLayout>
      <Component {...rest} />
    </AppLayout>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/login" component={Login} />
      <Route path="/">{(params) => <ProtectedRoute component={Dashboard} {...params} />}</Route>
      <Route path="/employees">{(params) => <ProtectedRoute component={Employees} {...params} />}</Route>
      <Route path="/employees/:id">{(params) => <ProtectedRoute component={EmployeeDetail} {...params} />}</Route>
      <Route path="/departments">{(params) => <ProtectedRoute component={Departments} {...params} />}</Route>
      <Route path="/attendance">{(params) => <ProtectedRoute component={Attendance} {...params} />}</Route>
      <Route path="/leaves">{(params) => <ProtectedRoute component={Leaves} {...params} />}</Route>
      <Route path="/payroll">{(params) => <ProtectedRoute component={Payroll} {...params} />}</Route>
      <Route path="/inventory">{(params) => <ProtectedRoute component={Inventory} {...params} />}</Route>
      <Route path="/customers">{(params) => <ProtectedRoute component={Customers} {...params} />}</Route>
      <Route path="/sales">{(params) => <ProtectedRoute component={Sales} {...params} />}</Route>
      <Route path="/invoices">{(params) => <ProtectedRoute component={Invoices} {...params} />}</Route>
      <Route path="/suppliers">{(params) => <ProtectedRoute component={Suppliers} {...params} />}</Route>
      <Route path="/purchase-orders">{(params) => <ProtectedRoute component={PurchaseOrders} {...params} />}</Route>
      <Route path="/crm">{(params) => <ProtectedRoute component={Crm} {...params} />}</Route>
      <Route path="/projects">{(params) => <ProtectedRoute component={Projects} {...params} />}</Route>
      <Route path="/tasks">{(params) => <ProtectedRoute component={Tasks} {...params} />}</Route>
      <Route path="/helpdesk">{(params) => <ProtectedRoute component={Helpdesk} {...params} />}</Route>
      <Route path="/settings">{(params) => <ProtectedRoute component={Settings} {...params} />}</Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
        <AuthProvider>
          <TooltipProvider>
            <Router />
            <Toaster />
          </TooltipProvider>
        </AuthProvider>
      </WouterRouter>
    </QueryClientProvider>
  );
}

export default App;
