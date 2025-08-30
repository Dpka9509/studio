
"use client";

import { BarChart, Users, ShieldAlert } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';

const chartData = [
  { month: 'Jan', reports: 12, incidents: 8 },
  { month: 'Feb', reports: 19, incidents: 15 },
  { month: 'Mar', reports: 3, incidents: 2 },
  { month: 'Apr', reports: 5, incidents: 4 },
  { month: 'May', reports: 2, incidents: 1 },
  { month: 'Jun', reports: 10, incidents: 7 },
];

const liveAlerts = [
    { id: 1, user: "John Doe", location: "Grand Park", time: "2m ago", status: "Active" },
    { id: 2, user: "Jane Smith", location: "Central Station", time: "5m ago", status: "Active" },
];

export default function AdminDashboard() {
  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-3xl font-bold">Dashboard</h1>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">1,234</div>
            <p className="text-xs text-muted-foreground">+5.1% from last month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Alerts</CardTitle>
            <ShieldAlert className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">2</div>
            <p className="text-xs text-muted-foreground">Live incidents requiring attention</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Reports This Month</CardTitle>
            <BarChart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">49</div>
            <p className="text-xs text-muted-foreground">-10.2% from last month</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Monthly Reports Overview</CardTitle>
          </CardHeader>
          <CardContent className="pl-2">
            <ChartContainer config={{}} className="h-[350px] w-full">
              <ResponsiveContainer>
                <BarChart data={chartData}>
                  <CartesianGrid vertical={false} />
                  <XAxis
                    dataKey="month"
                    tickLine={false}
                    tickMargin={10}
                    axisLine={false}
                  />
                  <YAxis />
                  <Tooltip cursor={false} content={<ChartTooltipContent />} />
                  <Legend />
                  <Bar dataKey="reports" fill="hsl(var(--primary))" radius={4} />
                  <Bar dataKey="incidents" fill="hsl(var(--destructive))" radius={4} />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Live Alerts</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
                {liveAlerts.map(alert => (
                    <div key={alert.id} className="flex items-center">
                        <ShieldAlert className="h-5 w-5 text-destructive mr-4" />
                        <div className="flex-1">
                            <p className="font-semibold">{alert.user}</p>
                            <p className="text-sm text-muted-foreground">{alert.location}</p>
                        </div>
                        <div className="text-right">
                           <p className="text-sm font-medium text-destructive">{alert.status}</p>
                           <p className="text-xs text-muted-foreground">{alert.time}</p>
                        </div>
                    </div>
                ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
