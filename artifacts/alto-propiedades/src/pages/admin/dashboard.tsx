import { AdminLayout } from "@/components/admin/AdminLayout";
import { useGetPropertiesSummary } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, MapPin, Tag, CheckCircle2, BadgeCheck } from "lucide-react";
import { PROPERTY_TYPES, JUDICIAL_STATUSES } from "@/lib/constants";
import { Skeleton } from "@/components/ui/skeleton";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Bar, BarChart, XAxis, YAxis, LabelList, CartesianGrid } from "recharts";

export default function AdminDashboard() {
  const { data: summary, isLoading } = useGetPropertiesSummary();

  const byTypeData = [...(summary?.byType ?? [])]
    .map((item) => ({
      label: PROPERTY_TYPES[item.type as keyof typeof PROPERTY_TYPES] || item.type,
      count: item.count,
    }))
    .sort((a, b) => b.count - a.count);

  const byStatusData = [...(summary?.byStatus ?? [])]
    .map((item) => ({
      label: JUDICIAL_STATUSES[item.status as keyof typeof JUDICIAL_STATUSES] || item.status,
      count: item.count,
    }))
    .sort((a, b) => b.count - a.count);

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="space-y-6">
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {Array(4).fill(0).map((_, i) => (
              <Card key={i}><CardContent className="p-6"><Skeleton className="h-16 w-full"/></CardContent></Card>
            ))}
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-primary">Dashboard</h1>
          <p className="text-muted-foreground mt-2">Resumen general del catálogo de propiedades.</p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card className="border-l-4 border-l-primary">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium">Total Propiedades</CardTitle>
              <Building2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{summary?.totalProperties || 0}</div>
            </CardContent>
          </Card>
          
          <Card className="border-l-4 border-l-emerald-500">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium">Propiedades Activas</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{summary?.activeProperties || 0}</div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-red-500">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium">Propiedades Vendidas</CardTitle>
              <BadgeCheck className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{summary?.soldProperties || 0}</div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-secondary">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium">Estados con Propiedades</CardTitle>
              <MapPin className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{summary?.byState.length || 0}</div>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-8 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                Por Tipo de Propiedad
              </CardTitle>
            </CardHeader>
            <CardContent>
              {byTypeData.length ? (
                <ChartContainer
                  config={{ count: { label: "Propiedades", color: "hsl(var(--primary))" } }}
                  className="w-full"
                  style={{ height: Math.max(byTypeData.length * 44, 120) }}
                >
                  <BarChart
                    data={byTypeData}
                    layout="vertical"
                    margin={{ left: 8, right: 32, top: 4, bottom: 4 }}
                  >
                    <CartesianGrid horizontal={false} strokeDasharray="3 3" />
                    <XAxis type="number" allowDecimals={false} hide />
                    <YAxis
                      type="category"
                      dataKey="label"
                      width={130}
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 12 }}
                    />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar dataKey="count" fill="var(--color-count)" radius={[0, 4, 4, 0]}>
                      <LabelList dataKey="count" position="right" className="fill-foreground text-xs font-semibold" />
                    </Bar>
                  </BarChart>
                </ChartContainer>
              ) : (
                <p className="text-sm text-muted-foreground">Sin datos</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Tag className="h-5 w-5" />
                Por Estatus Jurídico
              </CardTitle>
            </CardHeader>
            <CardContent>
              {byStatusData.length ? (
                <ChartContainer
                  config={{ count: { label: "Propiedades", color: "hsl(var(--secondary))" } }}
                  className="w-full"
                  style={{ height: Math.max(byStatusData.length * 44, 120) }}
                >
                  <BarChart
                    data={byStatusData}
                    layout="vertical"
                    margin={{ left: 8, right: 32, top: 4, bottom: 4 }}
                  >
                    <CartesianGrid horizontal={false} strokeDasharray="3 3" />
                    <XAxis type="number" allowDecimals={false} hide />
                    <YAxis
                      type="category"
                      dataKey="label"
                      width={130}
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 12 }}
                    />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar dataKey="count" fill="var(--color-count)" radius={[0, 4, 4, 0]}>
                      <LabelList dataKey="count" position="right" className="fill-foreground text-xs font-semibold" />
                    </Bar>
                  </BarChart>
                </ChartContainer>
              ) : (
                <p className="text-sm text-muted-foreground">Sin datos</p>
              )}
            </CardContent>
          </Card>
        </div>

      </div>
    </AdminLayout>
  );
}
