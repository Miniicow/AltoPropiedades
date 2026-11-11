import { AdminLayout } from "@/components/admin/AdminLayout";
import { useAdminListProperties, useAdminGetAvailableStates, useAdminDeleteProperty, useAdminUpdateProperty, getAdminListPropertiesQueryKey, type Property, PropertyPropertyType, UpdatePropertyBodyStatus } from "@workspace/api-client-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { SearchableSelect } from "@/components/SearchableSelect";
import { Link } from "wouter";
import { Plus, Edit, Trash2, MapPin, Upload, Download, FileSpreadsheet, Loader2, CheckCircle2, XCircle, FileText } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/format";
import { PROPERTY_TYPES, JUDICIAL_STATUSES, PROPERTY_STATUSES } from "@/lib/constants";
import { Skeleton } from "@/components/ui/skeleton";
import { useState, useRef, useEffect } from "react";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import { AdminQueryError } from "@/components/admin/AdminQueryError";
import { getAdminPropertyListState, getValidAdminPropertyPage } from "@/lib/admin-query-state";

interface BatchResult {
  row: number;
  status: "ok" | "error";
  title?: string;
  error?: string;
}

interface BatchResponse {
  total: number;
  created: number;
  errors: number;
  results: BatchResult[];
}

function StatusSelect({ property }: { property: Property }) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const updateMutation = useAdminUpdateProperty({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getAdminListPropertiesQueryKey() });
      },
      onError: () => toast({ title: "Error al cambiar el estado", variant: "destructive" }),
    },
  });

  return (
    <Select
      value={property.status}
      onValueChange={(value) =>
        updateMutation.mutate({ id: property.id, data: { status: value as UpdatePropertyBodyStatus } })
      }
    >
      <SelectTrigger
        className={`h-8 w-[120px] ${property.status === "vendido" ? "border-red-300 bg-red-50 text-red-700" : "border-emerald-300 bg-emerald-50 text-emerald-700"}`}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {Object.entries(PROPERTY_STATUSES).map(([val, label]) => (
          <SelectItem key={val} value={val}>{label}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function PublishedSwitch({ property }: { property: Property }) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const updateMutation = useAdminUpdateProperty({
    mutation: {
      onSuccess: (updated) => {
        queryClient.invalidateQueries({ queryKey: getAdminListPropertiesQueryKey() });
        toast({ title: updated.isActive ? "Propiedad publicada" : "Propiedad ocultada del sitio" });
      },
      onError: () => toast({ title: "Error al cambiar la publicación", variant: "destructive" }),
    },
  });

  return (
    <Switch
      checked={property.isActive}
      disabled={updateMutation.isPending}
      onCheckedChange={(checked) =>
        updateMutation.mutate({ id: property.id, data: { isActive: checked } })
      }
      aria-label={property.isActive ? "Publicada" : "No publicada"}
    />
  );
}

export default function AdminPropiedades() {
  const searchParams = new URLSearchParams(window.location.search);
  const requestedPage = Number(searchParams.get("page"));
  const requestedPropertyType = searchParams.get("propertyType");
  const [page, setPage] = useState(
    Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1,
  );
  const [propertyType, setPropertyType] = useState<PropertyPropertyType | "all">(
    requestedPropertyType && Object.prototype.hasOwnProperty.call(PROPERTY_TYPES, requestedPropertyType)
      ? (requestedPropertyType as PropertyPropertyType)
      : "all",
  );
  const [state, setState] = useState(searchParams.get("state") || "all");
  const [propertyToDelete, setPropertyToDelete] = useState<number | null>(null);
  const [batchDialogOpen, setBatchDialogOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [batchResult, setBatchResult] = useState<BatchResponse | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useAdminListProperties({
    page,
    limit: 10,
    propertyType: propertyType !== "all" ? propertyType : undefined,
    state: state !== "all" ? state : undefined,
  });
  const { data: states } = useAdminGetAvailableStates();
  useEffect(() => {
    if (!data) return;
    const validPage = getValidAdminPropertyPage(page, data.totalPages);
    if (validPage !== page) setPage(validPage);
  }, [data, page]);

  const listState = getAdminPropertyListState({
    isLoading,
    isError,
    properties: data?.properties,
  });
  const listQuery = new URLSearchParams({ page: String(page) });
  if (propertyType !== "all") listQuery.set("propertyType", propertyType);
  if (state !== "all") listQuery.set("state", state);
  const listReturnQuery = `?${listQuery.toString()}`;
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const deleteMutation = useAdminDeleteProperty({
    mutation: {
      onSuccess: () => {
        toast({ title: "Propiedad eliminada" });
        if (data?.properties.length === 1) {
          setPage((currentPage) => currentPage > 1 ? currentPage - 1 : currentPage);
        }
        queryClient.invalidateQueries({ queryKey: getAdminListPropertiesQueryKey() });
        setPropertyToDelete(null);
      },
      onError: () => {
        toast({ title: "Error al eliminar", variant: "destructive" });
        setPropertyToDelete(null);
      }
    }
  });

  const handleDownloadTemplate = async () => {
    try {
      const res = await fetch("/api/admin/properties/template", { credentials: "include" });
      if (!res.ok) throw new Error("Error al descargar");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "template_propiedades.xlsx";
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      toast({ title: "Error al descargar el template", variant: "destructive" });
    }
  };

  const handleBatchUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setBatchResult(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/admin/properties/batch", {
        method: "POST",
        credentials: "include",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        toast({ title: data.error || "Error al procesar el archivo", variant: "destructive" });
        return;
      }

      setBatchResult(data);
      queryClient.invalidateQueries({ queryKey: getAdminListPropertiesQueryKey() });
    } catch {
      toast({ title: "Error al subir el archivo", variant: "destructive" });
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const closeBatchDialog = () => {
    setBatchDialogOpen(false);
    setBatchResult(null);
  };

  return (
    <AdminLayout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-primary">Propiedades</h1>
          <p className="text-muted-foreground mt-1">Gestiona el catálogo de propiedades del sistema.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2" onClick={() => setBatchDialogOpen(true)}>
            <FileSpreadsheet className="h-4 w-4" />
            Carga Masiva
          </Button>
          <Link href={`/admin/propiedades/nueva${listReturnQuery}`}>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Nueva Propiedad
            </Button>
          </Link>
        </div>
      </div>

      <div className="mb-6 grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Ubicación
          </label>
          <SearchableSelect
            value={state}
            onValueChange={(value) => {
              setState(value);
              setPage(1);
            }}
            options={[
              { value: "all", label: "Todas las ubicaciones" },
              ...(states?.map((stateName) => ({ value: stateName, label: stateName })) ?? []),
            ]}
            placeholder="Todas las ubicaciones"
            searchPlaceholder="Buscar ubicación..."
          />
        </div>
        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Tipo de inmueble
          </label>
          <SearchableSelect
            value={propertyType}
            onValueChange={(value) => {
              setPropertyType(value as PropertyPropertyType | "all");
              setPage(1);
            }}
            options={[
              { value: "all", label: "Todos los tipos" },
              ...Object.entries(PROPERTY_TYPES).map(([value, label]) => ({ value, label })),
            ]}
            placeholder="Todos los tipos"
            searchPlaceholder="Buscar tipo de inmueble..."
          />
        </div>
      </div>

      <div className="rounded-md border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Propiedad</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead>Estatus</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead>Publicada</TableHead>
              <TableHead className="text-right">Precio</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {listState === "loading" ? (
              Array(5).fill(0).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-12 w-full" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-10" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-24 ml-auto" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-20 ml-auto" /></TableCell>
                </TableRow>
              ))
            ) : listState === "error" ? (
              <TableRow>
                <TableCell colSpan={7} className="p-4">
                  <AdminQueryError
                    error={error}
                    onRetry={() => void refetch()}
                    isRetrying={isFetching}
                  />
                </TableCell>
              </TableRow>
            ) : listState === "results" && data ? (
              data.properties.map((prop) => (
                <TableRow key={prop.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="font-medium truncate max-w-[300px]">{prop.title}</div>
                      {prop.price == null && (
                        <Badge variant="outline" className="border-amber-300 bg-amber-50 text-amber-700 shrink-0">
                          Borrador
                        </Badge>
                      )}
                    </div>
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
                  <TableCell>
                    <StatusSelect property={prop} />
                  </TableCell>
                  <TableCell>
                    <PublishedSwitch property={prop} />
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    {prop.price != null ? formatCurrency(prop.price) : <span className="text-muted-foreground">—</span>}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Link href={`/admin/propiedades/${prop.id}/ficha${listReturnQuery}`}>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-secondary" title="Ficha técnica">
                          <FileText className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Link href={`/admin/propiedades/${prop.id}/editar${listReturnQuery}`}>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-primary" title="Editar">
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
            ) : listState === "empty" ? (
              <TableRow>
                <TableCell colSpan={7} className="py-8 text-center" data-testid="status-properties-empty">
                  {state !== "all" || propertyType !== "all" ? (
                    <div className="space-y-3">
                      <p className="text-muted-foreground">
                        No se encontraron propiedades con los filtros seleccionados.
                      </p>
                      <Button
                        variant="outline"
                        size="sm"
                        data-testid="button-clear-property-filters"
                        onClick={() => {
                          setState("all");
                          setPropertyType("all");
                          setPage(1);
                        }}
                      >
                        Limpiar filtros
                      </Button>
                    </div>
                  ) : (
                    <p className="text-muted-foreground">
                      Aún no hay propiedades registradas.
                    </p>
                  )}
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

      <Dialog open={batchDialogOpen} onOpenChange={closeBatchDialog}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Carga Masiva de Propiedades</DialogTitle>
            <DialogDescription>
              Sube un archivo Excel (.xlsx) con los datos de las propiedades. Las imágenes se agregan después desde el editor.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-2">
            <Card className="border-dashed">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <Download className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-sm">Template de ejemplo</p>
                    <p className="text-xs text-muted-foreground">Descarga el archivo con las columnas correctas y ejemplos</p>
                  </div>
                  <Button variant="outline" size="sm" onClick={handleDownloadTemplate}>
                    Descargar
                  </Button>
                </div>
              </CardContent>
            </Card>

            {!batchResult && (
              <div className="space-y-3">
                <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer hover:bg-muted/50 transition-colors">
                  {uploading ? (
                    <div className="flex flex-col items-center gap-2">
                      <Loader2 className="h-8 w-8 animate-spin text-primary" />
                      <span className="text-sm text-muted-foreground">Procesando archivo...</span>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-2">
                      <Upload className="h-8 w-8 text-muted-foreground" />
                      <span className="text-sm font-medium">Seleccionar archivo .xlsx</span>
                      <span className="text-xs text-muted-foreground">Máximo 10 MB</span>
                    </div>
                  )}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".xlsx,.xls"
                    className="hidden"
                    onChange={handleBatchUpload}
                    disabled={uploading}
                  />
                </label>
              </div>
            )}

            {batchResult && (
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-3">
                  <Card>
                    <CardContent className="p-3 text-center">
                      <p className="text-2xl font-bold">{batchResult.total}</p>
                      <p className="text-xs text-muted-foreground">Total filas</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-3 text-center">
                      <p className="text-2xl font-bold text-emerald-600">{batchResult.created}</p>
                      <p className="text-xs text-muted-foreground">Creadas</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-3 text-center">
                      <p className="text-2xl font-bold text-destructive">{batchResult.errors}</p>
                      <p className="text-xs text-muted-foreground">Errores</p>
                    </CardContent>
                  </Card>
                </div>

                {batchResult.errors > 0 && (
                  <div className="max-h-48 overflow-y-auto rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-16">Fila</TableHead>
                          <TableHead>Título</TableHead>
                          <TableHead>Error</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {batchResult.results
                          .filter((r) => r.status === "error")
                          .map((r, i) => (
                            <TableRow key={i}>
                              <TableCell className="font-mono text-sm">{r.row}</TableCell>
                              <TableCell className="text-sm truncate max-w-[120px]">{r.title || "—"}</TableCell>
                              <TableCell className="text-sm text-destructive">{r.error}</TableCell>
                            </TableRow>
                          ))}
                      </TableBody>
                    </Table>
                  </div>
                )}

                {batchResult.created > 0 && batchResult.errors === 0 && (
                  <div className="flex items-center gap-2 p-3 bg-emerald-50 text-emerald-700 rounded-lg text-sm">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    Todas las propiedades se cargaron exitosamente.
                  </div>
                )}

                {batchResult.errors > 0 && batchResult.created > 0 && (
                  <div className="flex items-center gap-2 p-3 bg-amber-50 text-amber-700 rounded-lg text-sm">
                    <XCircle className="h-4 w-4 shrink-0" />
                    Se crearon {batchResult.created} propiedades. Las filas con errores no se cargaron.
                  </div>
                )}

                <Button variant="outline" className="w-full" onClick={closeBatchDialog}>
                  Cerrar
                </Button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
