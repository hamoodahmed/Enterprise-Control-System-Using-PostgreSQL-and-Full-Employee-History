import { 
  useGetDashboardSummary, 
  useGetRevenueTrend, 
  useGetRecentActivity 
} from "@workspace/api-client-react";
import { 
  Users, 
  TrendingUp, 
  ShoppingCart, 
  Calendar, 
  AlertTriangle, 
  LifeBuoy, 
  Briefcase 
} from "lucide-react";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { format, parseISO } from "date-fns";

export default function Dashboard() {
  const { data: summary, isLoading: isLoadingSummary } = useGetDashboardSummary();
  const { data: revenueTrend, isLoading: isLoadingRevenue } = useGetRevenueTrend();
  const { data: activity, isLoading: isLoadingActivity } = useGetRecentActivity();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <div className="text-sm text-muted-foreground">
          Last updated: {new Date().toLocaleTimeString()}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard 
          title="Total Employees" 
          value={summary?.totalEmployees} 
          icon={<Users className="h-4 w-4" />} 
          isLoading={isLoadingSummary} 
        />
        <KpiCard 
          title="Total Revenue" 
          value={summary ? `$${summary.totalRevenue.toLocaleString()}` : undefined} 
          icon={<TrendingUp className="h-4 w-4" />} 
          isLoading={isLoadingSummary} 
          trend="+12%"
        />
        <KpiCard 
          title="Open Orders" 
          value={summary?.openOrders} 
          icon={<ShoppingCart className="h-4 w-4" />} 
          isLoading={isLoadingSummary} 
        />
        <KpiCard 
          title="Active Projects" 
          value={summary?.activeProjects} 
          icon={<Briefcase className="h-4 w-4" />} 
          isLoading={isLoadingSummary} 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Chart */}
        <Card className="col-span-1 lg:col-span-2">
          <CardHeader>
            <CardTitle>Revenue Trend (YTD)</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoadingRevenue ? (
              <Skeleton className="w-full h-[300px]" />
            ) : (
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={revenueTrend} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis 
                      dataKey="month" 
                      tickLine={false} 
                      axisLine={false} 
                      tickMargin={10}
                      fontSize={12}
                    />
                    <YAxis 
                      tickLine={false} 
                      axisLine={false} 
                      tickMargin={10}
                      fontSize={12}
                      tickFormatter={(value) => `$${value/1000}k`}
                    />
                    <Tooltip 
                      cursor={{ stroke: 'hsl(var(--muted))' }}
                      contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))' }}
                      formatter={(value: number) => [`$${value.toLocaleString()}`, 'Revenue']}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="value" 
                      stroke="hsl(var(--primary))" 
                      strokeWidth={3}
                      dot={false}
                      activeDot={{ r: 6, fill: "hsl(var(--primary))" }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Activity Feed */}
        <Card className="col-span-1">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoadingActivity ? (
              <div className="space-y-4">
                {[1, 2, 3, 4, 5].map(i => (
                  <div key={i} className="flex gap-3">
                    <Skeleton className="h-8 w-8 rounded-full" />
                    <div className="space-y-2 flex-1">
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-6">
                {activity?.map((item) => (
                  <div key={item.id} className="flex gap-4">
                    <div className="mt-0.5 relative">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
                        <ActivityIcon type={item.type} />
                      </span>
                    </div>
                    <div className="flex-1 space-y-1">
                      <p className="text-sm text-foreground leading-snug">
                        {item.description}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {format(parseISO(item.createdAt), "MMM d, h:mm a")}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Secondary KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <KpiCard 
          title="Pending Leaves" 
          value={summary?.pendingLeaves} 
          icon={<Calendar className="h-4 w-4" />} 
          isLoading={isLoadingSummary} 
          className="bg-muted/30 border-dashed"
        />
        <KpiCard 
          title="Low Stock Items" 
          value={summary?.lowStockItems} 
          icon={<AlertTriangle className="h-4 w-4" />} 
          isLoading={isLoadingSummary} 
          className="bg-destructive/5 border-destructive/20 text-destructive"
        />
        <KpiCard 
          title="Open Tickets" 
          value={summary?.openTickets} 
          icon={<LifeBuoy className="h-4 w-4" />} 
          isLoading={isLoadingSummary} 
          className="bg-muted/30 border-dashed"
        />
      </div>
    </div>
  );
}

function KpiCard({ title, value, icon, isLoading, trend, className = "" }: any) {
  return (
    <Card className={className}>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <div className="text-muted-foreground">{icon}</div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-8 w-24" />
        ) : (
          <div className="flex items-baseline gap-2">
            <div className="text-2xl font-bold">{value !== undefined ? value : "—"}</div>
            {trend && <div className="text-xs font-medium text-emerald-500">{trend}</div>}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function ActivityIcon({ type }: { type: string }) {
  switch (type) {
    case 'order': return <ShoppingCart className="h-4 w-4" />;
    case 'employee': return <Users className="h-4 w-4" />;
    case 'ticket': return <LifeBuoy className="h-4 w-4" />;
    default: return <Briefcase className="h-4 w-4" />;
  }
}
