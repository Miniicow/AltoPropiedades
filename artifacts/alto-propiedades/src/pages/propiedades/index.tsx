import { useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { useListProperties, useGetAvailableStates, PropertyPropertyType, PropertyJudicialStatus } from "@workspace/api-client-react";
import { PropertyCard } from "@/components/PropertyCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { PROPERTY_TYPES, JUDICIAL_STATUSES } from "@/lib/constants";
import { useLocation } from "wouter";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

export default function Propiedades() {
  const [location] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [propertyType, setPropertyType] = useState<PropertyPropertyType | "all">("all");
  const [state, setState] = useState<string>("all");
  const [judicialStatus, setJudicialStatus] = useState<PropertyJudicialStatus | "all">("all");
  const [page, setPage] = useState(1);
  const limit = 12;

  // Build params object, omitting "all" values
  const queryParams = {
    search: search || undefined,
    propertyType: propertyType !== "all" ? propertyType : undefined,
    state: state !== "all" ? state : undefined,
    judicialStatus: judicialStatus !== "all" ? judicialStatus : undefined,
    page,
    limit
  };

  const { data, isLoading } = useListProperties(queryParams);
  const { data: states } = useGetAvailableStates();

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1); // Reset to first page on new search
  };

  const resetFilters = () => {
    setSearch("");
    setPropertyType("all");
    setState("all");
    setJudicialStatus("all");
    setPage(1);
  };

  const FilterContent = () => (
    <div className="space-y-6">
      <div className="space-y-2">
        <label className="text-sm font-medium">Tipo de Propiedad</label>
        <Select value={propertyType} onValueChange={(val) => { setPropertyType(val as any); setPage(1); }}>
          <SelectTrigger>
            <SelectValue placeholder="Todos los tipos" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los tipos</SelectItem>
            {Object.entries(PROPERTY_TYPES).map(([val, label]) => (
              <SelectItem key={val} value={val}>{label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Estado</label>
        <Select value={state} onValueChange={(val) => { setState(val); setPage(1); }}>
          <SelectTrigger>
            <SelectValue placeholder="Todos los estados" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los estados</SelectItem>
            {states?.map((s) => (
              <SelectItem key={s} value={s}>{s}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Estatus Jurídico</label>
        <Select value={judicialStatus} onValueChange={(val) => { setJudicialStatus(val as any); setPage(1); }}>
          <SelectTrigger>
            <SelectValue placeholder="Todos los estatus" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los estatus</SelectItem>
            {Object.entries(JUDICIAL_STATUSES).map(([val, label]) => (
              <SelectItem key={val} value={val}>{label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Button variant="outline" className="w-full" onClick={resetFilters}>
        <X className="mr-2 h-4 w-4" />
        Limpiar Filtros
      </Button>
    </div>
  );

  return (
    <Layout>
      <div className="bg-primary/5 py-8 border-b">
        <div className="container mx-auto px-4 md:px-6">
          <h1 className="text-3xl font-serif font-bold text-primary">Catálogo de Propiedades</h1>
          <p className="text-muted-foreground mt-2">Encuentra la oportunidad de inversión ideal para ti.</p>
        </div>
      </div>

      <div className="container mx-auto px-4 md:px-6 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* Desktop Filters Sidebar */}
          <aside className="hidden lg:block w-64 shrink-0 space-y-8">
            <div className="sticky top-24">
              <h2 className="font-bold text-lg mb-6 flex items-center gap-2">
                <SlidersHorizontal className="h-5 w-5" />
                Filtros
              </h2>
              <FilterContent />
            </div>
          </aside>

          {/* Main Content */}
          <div className="flex-1">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-8">
              <form onSubmit={handleSearchSubmit} className="relative w-full sm:max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder="Buscar colonia, ciudad, descripción..." 
                  className="pl-9"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </form>

              {/* Mobile Filters */}
              <Sheet>
                <SheetTrigger asChild className="lg:hidden w-full sm:w-auto">
                  <Button variant="outline" className="gap-2">
                    <SlidersHorizontal className="h-4 w-4" />
                    Filtros
                  </Button>
                </SheetTrigger>
                <SheetContent side="left">
                  <SheetHeader className="mb-6">
                    <SheetTitle>Filtros</SheetTitle>
                  </SheetHeader>
                  <FilterContent />
                </SheetContent>
              </Sheet>
            </div>

            {/* Results Grid */}
            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {Array(6).fill(0).map((_, i) => (
                  <div key={i} className="flex flex-col gap-2">
                    <Skeleton className="h-[200px] w-full rounded-xl" />
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                ))}
              </div>
            ) : data?.properties.length ? (
              <>
                <div className="mb-4 text-sm text-muted-foreground">
                  Mostrando {data.properties.length} de {data.total} propiedades
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {data.properties.map((property) => (
                    <PropertyCard key={property.id} property={property} />
                  ))}
                </div>

                {/* Pagination */}
                {data.totalPages > 1 && (
                  <div className="flex justify-center items-center gap-2 mt-12">
                    <Button
                      variant="outline"
                      disabled={page === 1}
                      onClick={() => setPage(p => p - 1)}
                    >
                      Anterior
                    </Button>
                    <span className="text-sm font-medium">
                      Página {page} de {data.totalPages}
                    </span>
                    <Button
                      variant="outline"
                      disabled={page === data.totalPages}
                      onClick={() => setPage(p => p + 1)}
                    >
                      Siguiente
                    </Button>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-20 px-4 border border-dashed rounded-xl bg-card">
                <Search className="h-10 w-10 text-muted-foreground mx-auto mb-4 opacity-50" />
                <h3 className="text-lg font-bold mb-2">No se encontraron propiedades</h3>
                <p className="text-muted-foreground max-w-md mx-auto mb-6">
                  Intenta ajustar tus filtros o realizar una búsqueda diferente para encontrar lo que buscas.
                </p>
                <Button variant="outline" onClick={resetFilters}>
                  Limpiar todos los filtros
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
