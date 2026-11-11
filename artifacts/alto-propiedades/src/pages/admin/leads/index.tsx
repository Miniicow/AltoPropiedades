import { AdminLayout } from "@/components/admin/AdminLayout";
import { adminExportLeads } from "@workspace/api-client-react";
import {
  useAdminListLeads,
  useAdminListProperties,
  useAdminDeleteLead,
  getAdminListLeadsQueryKey,
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Download, Trash2, Mail, Phone, ExternalLink, Search, X } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { formatDate } from "@/lib/format";
import { Link } from "wouter";
import { AdminQueryError } from "@/components/admin/AdminQueryError";

export default function AdminLeads() {
  const [page, setPage] = useState(1);
  const [isExporting, setIsExporting] = useState(false);
  const [search, setSearch] = useState("");
  const [propertyId, setPropertyId] = useState("all");
  const { data: propertiesData } = useAdminListProperties({ page: 1, limit: 1000 });
  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useAdminListLeads({
    page,
    limit: 15,
    search: search.trim() || undefined,
    propertyId: propertyId === "all" ? undefined : Number(propertyId),
  });
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const exportLeads = async () => {
    setIsExporting(true);
    try {
      const file = await adminExportLeads();
      const downloadUrl = URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = "contactos_alto_propiedades.xlsx";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
    } catch (error) {
      const isUnauthorized =
        typeof error === "object" &&
        error !== null &&
        "status" in error &&
        error.status === 401;
      toast({
        title: "No se pudieron descargar los contactos",
        description: isUnauthorized
          ? "Tu sesión expiró. Inicia sesión de nuevo e inténtalo otra vez."
          : "Ocurrió un problema al generar el archivo. Inténtalo de nuevo.",
        variant: "destructive",
      });
    } finally {
      setIsExporting(false);
    }
  };

  const deleteMutation = useAdminDeleteLead({
    mutation: {
      onSuccess: () => {
        toast({ title: "Lead eliminado" });
        queryClient.invalidateQueries({ queryKey: getAdminListLeadsQueryKey() });
      },
      onError: () => {
        toast({ title: "Error al eliminar", variant: "destructive" });
      }
    }
  });
  const hasFilters = search.trim().length > 0 || propertyId !== "all";

  return (
    <AdminLayout>
      <div className="mb-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-primary">Leads de Contacto</h1>
            <p className="text-muted-foreground mt-1">Gestiona las solicitudes de información de los clientes.</p>
          </div>
          <Button
            onClick={() => void exportLeads()}
            disabled={isExporting}
            data-testid="button-export-leads"
          >
            <Download className="mr-2 h-4 w-4" />
            {isExporting ? "Preparando archivo..." : "Descargar contactos"}
          </Button>
        </div>
      </div>

      {isError && (
        <div className="mb-6">
          <AdminQueryError
            error={error}
            onRetry={() => void refetch()}
            isRetrying={isFetching}
          />
        </div>
      )}

      <div className="mb-4 flex flex-col gap-3 rounded-md border bg-card p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Buscar por nombre, correo o teléfono"
            aria-label="Buscar contactos por nombre, correo o teléfono"
            className="pl-9"
          />
        </div>
        <Select
          value={propertyId}
          onValueChange={(value) => {
            if (!value) return;
            setPropertyId(value);
            setPage(1);
          }}
        >
          <SelectTrigger className="sm:w-[280px]" aria-label="Filtrar por propiedad">
            <SelectValue placeholder="Todas las propiedades" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas las propiedades</SelectItem>
            {propertiesData?.properties.map((property) => (
              <SelectItem key={property.id} value={String(property.id)}>
                {property.title} · {property.propertyCode}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {hasFilters && (
          <Button
            type="button"
            variant="outline"
            className="gap-2"
            onClick={() => {
              setSearch("");
              setPropertyId("all");
              setPage(1);
            }}
          >
            <X className="h-4 w-4" />
            Limpiar filtros
          </Button>
        )}
      </div>

      <div className="rounded-md border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Fecha</TableHead>
              <TableHead>Contacto</TableHead>
              <TableHead>Propiedad de interés</TableHead>
              <TableHead>Mensaje</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array(5).fill(0).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-6 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-12 w-full" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-full" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-full" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-8 ml-auto" /></TableCell>
                </TableRow>
              ))
            ) : isError && !data ? (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center text-destructive">
                  No se pudieron mostrar los contactos de esta página.
                </TableCell>
              </TableRow>
            ) : data?.leads.length ? (
              data.leads.map((lead) => (
                <TableRow key={lead.id}>
                  <TableCell className="whitespace-nowrap text-muted-foreground">
                    {formatDate(lead.createdAt)}
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">{lead.name}</div>
                    <div className="flex flex-col gap-1 mt-1 text-sm text-muted-foreground">
                      <a href={`mailto:${lead.email}`} className="flex items-center gap-1 hover:text-primary">
                        <Mail className="h-3 w-3" /> {lead.email}
                      </a>
                      <a href={`tel:${lead.phone}`} className="flex items-center gap-1 hover:text-primary">
                        <Phone className="h-3 w-3" /> {lead.phone}
                      </a>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Link href={`/propiedades/${lead.propertyId}`}>
                      <a target="_blank" className="text-sm font-medium text-primary hover:underline flex items-center gap-1 line-clamp-2 max-w-[200px]">
                        {lead.propertyTitle} <ExternalLink className="h-3 w-3 shrink-0" />
                      </a>
                    </Link>
                  </TableCell>
                  <TableCell>
                    <p className="text-sm text-muted-foreground max-w-[300px] line-clamp-3" title={lead.message}>
                      {lead.message}
                    </p>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                      onClick={() => {
                        if(confirm("¿Eliminar este lead permanentemente?")) {
                          deleteMutation.mutate({ id: lead.id });
                        }
                      }}
                      disabled={deleteMutation.isPending}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : !isError && data ? (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                  {hasFilters
                    ? "No hay contactos que coincidan con los filtros."
                    : "No hay leads registrados."}
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
      </div>

      {data && (
        <div className="flex justify-between items-center mt-6">
          <div className="text-sm text-muted-foreground">
            {data.total > 0
              ? `Mostrando ${data.leads.length} de ${data.total} contactos · página ${data.page} de ${data.totalPages}`
              : "0 contactos"}
          </div>
          {data.totalPages > 1 && <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={data.page === 1 || isFetching}
              onClick={() => setPage(p => p - 1)}
            >
              Anterior
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={data.page === data.totalPages || isFetching}
              onClick={() => setPage(p => p + 1)}
            >
              Siguiente
            </Button>
          </div>}
        </div>
      )}
    </AdminLayout>
  );
}
