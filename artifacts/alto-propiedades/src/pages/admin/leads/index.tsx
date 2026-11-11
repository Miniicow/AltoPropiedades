import { AdminLayout } from "@/components/admin/AdminLayout";
import { useAdminListLeads, useAdminDeleteLead, getAdminListLeadsQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Trash2, Mail, Phone, ExternalLink } from "lucide-react";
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
  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useAdminListLeads({ page, limit: 15 });
  const queryClient = useQueryClient();
  const { toast } = useToast();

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

  return (
    <AdminLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-primary">Leads de Contacto</h1>
        <p className="text-muted-foreground mt-1">Gestiona las solicitudes de información de los clientes.</p>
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
                  No hay leads registrados.
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
      </div>

      {data && data.totalPages > 1 && (
        <div className="flex justify-between items-center mt-6">
          <div className="text-sm text-muted-foreground">
            Mostrando página {page} de {data.totalPages}
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page === 1}
              onClick={() => setPage(p => p - 1)}
            >
              Anterior
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page === data.totalPages}
              onClick={() => setPage(p => p + 1)}
            >
              Siguiente
            </Button>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
