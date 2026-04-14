import { AdminLayout } from "@/components/admin/AdminLayout";
import { useAdminListProperties, useAdminDeleteProperty, getAdminListPropertiesQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Plus, Edit, Trash2, MapPin } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/format";
import { PROPERTY_TYPES, JUDICIAL_STATUSES } from "@/lib/constants";
import { Skeleton } from "@/components/ui/skeleton";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function AdminPropiedades() {
  const [page, setPage] = useState(1);
  const [propertyToDelete, setPropertyToDelete] = useState<number | null>(null);
  const { data, isLoading } = useAdminListProperties({ page, limit: 10 });
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const deleteMutation = useAdminDeleteProperty({
    mutation: {
      onSuccess: () => {
        toast({ title: "Propiedad eliminada" });
        queryClient.invalidateQueries({ queryKey: getAdminListPropertiesQueryKey() });
        setPropertyToDelete(null);
      },
      onError: () => {
        toast({ title: "Error al eliminar", variant: "destructive" });
        setPropertyToDelete(null);
      }
    }
  });

  return (
    <AdminLayout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-primary">Propiedades</h1>
          <p className="text-muted-foreground mt-1">Gestiona el catálogo de propiedades del sistema.</p>
        </div>
        <Link href="/admin/propiedades/nueva">
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Nueva Propiedad
          </Button>
        </Link>
      </div>

      <div className="rounded-md border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Propiedad</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead>Estatus</TableHead>
              <TableHead className="text-right">Precio</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array(5).fill(0).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-12 w-full" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-24 ml-auto" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-20 ml-auto" /></TableCell>
                </TableRow>
              ))
            ) : data?.properties.length ? (
              data.properties.map((prop) => (
                <TableRow key={prop.id}>
                  <TableCell>
                    <div className="font-medium truncate max-w-[300px]">{prop.title}</div>
                    <div className="text-sm text-muted-foreground flex items-center gap-1 mt-1 truncate max-w-[300px]">
                      <MapPin className="h-3 w-3" />
                      {prop.city}, {prop.state}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{PROPERTY_TYPES[prop.propertyType]}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="bg-secondary/10 text-secondary hover:bg-secondary/20">
                      {JUDICIAL_STATUSES[prop.judicialStatus]}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    {formatCurrency(prop.price)}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Link href={`/admin/propiedades/${prop.id}/editar`}>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-primary">
                          <Edit className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                        onClick={() => setPropertyToDelete(prop.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                  No hay propiedades registradas.
                </TableCell>
              </TableRow>
            )}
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

      <AlertDialog open={!!propertyToDelete} onOpenChange={(open) => !open && setPropertyToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar propiedad?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. La propiedad será eliminada permanentemente.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => propertyToDelete && deleteMutation.mutate({ id: propertyToDelete })}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteMutation.isPending ? "Eliminando..." : "Eliminar"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminLayout>
  );
}
