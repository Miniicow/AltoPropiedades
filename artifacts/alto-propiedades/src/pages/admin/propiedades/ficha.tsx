import { AdminLayout } from "@/components/admin/AdminLayout";
import { useGetProperty } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link, useParams } from "wouter";
import { useEffect } from "react";
import { ArrowLeft, Printer, MapPin, BedDouble, Bath, Car, Maximize, LandPlot } from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/format";
import { PROPERTY_TYPES, JUDICIAL_STATUSES, PRODUCTO_VENTA } from "@/lib/constants";

function DataRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4 border-b border-gray-100 py-2 text-sm">
      <span className="text-gray-500">{label}</span>
      <span className="font-medium text-gray-900 text-right">{value}</span>
    </div>
  );
}

function Feature({ icon: Icon, label, value }: { icon: typeof BedDouble; label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-gray-200 bg-gray-50 p-3 text-center">
      <Icon className="mb-1 h-5 w-5 text-[hsl(180,70%,18%)]" />
      <span className="text-base font-bold text-gray-900">{value}</span>
      <span className="text-[11px] uppercase tracking-wide text-gray-500">{label}</span>
    </div>
  );
}

export default function AdminPropiedadFicha() {
  const params = useParams();
  const propertyId = Number(params.id);
  const { data: property, isLoading, error } = useGetProperty(propertyId);

  useEffect(() => {
    document.body.classList.add("ficha-active");
    return () => document.body.classList.remove("ficha-active");
  }, []);

  return (
    <AdminLayout>
      <div className="ficha-no-print mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Link href="/admin/propiedades">
            <Button variant="ghost" size="icon" className="h-9 w-9">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-primary">Ficha Técnica</h1>
            <p className="text-sm text-muted-foreground">Vista imprimible de la propiedad.</p>
          </div>
        </div>
        <Button onClick={() => window.print()} className="gap-2" disabled={!property}>
          <Printer className="h-4 w-4" />
          Exportar PDF
        </Button>
      </div>

      {isLoading ? (
        <div className="mx-auto max-w-3xl space-y-4">
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="h-40 w-full" />
        </div>
      ) : error || !property ? (
        <div className="mx-auto max-w-3xl rounded-lg border bg-card p-10 text-center text-muted-foreground">
          No se pudo cargar la propiedad.
        </div>
      ) : (
        <div
          id="ficha-print"
          className="mx-auto max-w-3xl bg-white text-gray-900 shadow-sm ring-1 ring-gray-200 print:shadow-none print:ring-0"
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-4 border-b-2 border-[hsl(42,100%,56%)] px-8 pt-8 pb-5">
            <div>
              <img src="/logo.png" alt="Alto Propiedades" className="mb-3 h-9" />
              <p className="text-xs uppercase tracking-[0.25em] text-gray-500">Ficha Técnica de Propiedad</p>
            </div>
            <div className="text-right">
              <p className="text-[11px] uppercase tracking-wide text-gray-400">Código</p>
              <p className="font-mono text-lg font-bold text-[hsl(180,70%,18%)]">{property.propertyCode}</p>
              <p className="mt-1 text-[11px] text-gray-400">Emitida: {formatDate(new Date().toISOString())}</p>
            </div>
          </div>

          <div className="px-8 py-6">
            {/* Cover image */}
            {property.images.length > 0 && (
              <div className="ficha-page-break mb-6 overflow-hidden rounded-lg border border-gray-200">
                <img
                  src={`/api/storage${property.images[0]}`}
                  alt={property.title}
                  className="h-64 w-full object-cover"
                />
              </div>
            )}

            {/* Title + location + price */}
            <div className="ficha-page-break mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="text-2xl font-bold leading-tight text-gray-900">{property.title}</h2>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-gray-600">
                  <MapPin className="h-4 w-4 text-[hsl(42,100%,45%)]" />
                  {property.address}, {property.city}, {property.state}
                </p>
              </div>
              <div className="shrink-0 text-right">
                {property.originalPrice && property.originalPrice > property.price && (
                  <p className="text-sm text-gray-400 line-through">{formatCurrency(property.originalPrice)}</p>
                )}
                <p className="text-3xl font-extrabold text-[hsl(180,70%,18%)]">{formatCurrency(property.price)}</p>
                {property.discount != null && property.discount > 0 && (
                  <span className="mt-1 inline-block rounded-full bg-red-600 px-2.5 py-0.5 text-xs font-bold text-white">
                    -{property.discount}% de descuento
                  </span>
                )}
              </div>
            </div>

            {/* Key features grid */}
            <div className="ficha-page-break mb-6 grid grid-cols-2 gap-3 sm:grid-cols-5">
              {property.bedrooms != null && <Feature icon={BedDouble} label="Recámaras" value={property.bedrooms} />}
              {property.bathrooms != null && <Feature icon={Bath} label="Baños" value={property.bathrooms} />}
              {property.parkingSpaces != null && <Feature icon={Car} label="Estac." value={property.parkingSpaces} />}
              {property.areaSqm != null && <Feature icon={Maximize} label="m² const." value={property.areaSqm} />}
              {property.lotSizeSqm != null && <Feature icon={LandPlot} label="m² terreno" value={property.lotSizeSqm} />}
            </div>

            {/* Two columns: general info + legal/commercial */}
            <div className="ficha-page-break mb-6 grid grid-cols-1 gap-x-10 gap-y-1 sm:grid-cols-2">
              <div>
                <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-[hsl(180,70%,18%)]">
                  Información General
                </h3>
                <DataRow label="Tipo de propiedad" value={PROPERTY_TYPES[property.propertyType]} />
                <DataRow label="Estado" value={property.state} />
                <DataRow label="Ciudad" value={property.city} />
                <DataRow label="Dirección" value={property.address} />
              </div>
              <div>
                <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-[hsl(180,70%,18%)]">
                  Situación Jurídica
                </h3>
                <DataRow label="Estatus jurídico" value={JUDICIAL_STATUSES[property.judicialStatus]} />
                {property.productoVenta && (
                  <DataRow label="Producto de venta" value={PRODUCTO_VENTA[property.productoVenta]} />
                )}
                <DataRow label="Precio de venta" value={formatCurrency(property.price)} />
                {property.originalPrice != null && (
                  <DataRow label="Precio original" value={formatCurrency(property.originalPrice)} />
                )}
              </div>
            </div>

            {/* Description */}
            <div className="ficha-page-break mb-6">
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-[hsl(180,70%,18%)]">Descripción</h3>
              <p className="whitespace-pre-line text-sm leading-relaxed text-gray-700">{property.description}</p>
            </div>

            {/* Features / amenities */}
            {property.features && property.features.length > 0 && (
              <div className="ficha-page-break mb-6">
                <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-[hsl(180,70%,18%)]">
                  Características y Amenidades
                </h3>
                <div className="flex flex-wrap gap-2">
                  {property.features.map((f, i) => (
                    <span
                      key={i}
                      className="rounded-md border border-gray-200 bg-gray-50 px-2.5 py-1 text-xs text-gray-700"
                    >
                      {f}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Additional images */}
            {property.images.length > 1 && (
              <div className="ficha-page-break mb-2">
                <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-[hsl(180,70%,18%)]">
                  Galería
                </h3>
                <div className="grid grid-cols-3 gap-2">
                  {property.images.slice(1, 7).map((img, i) => (
                    <div key={i} className="overflow-hidden rounded-md border border-gray-200">
                      <img src={`/api/storage${img}`} alt={`Imagen ${i + 2}`} className="h-24 w-full object-cover" />
                    </div>
                  ))}
                </div>
              </div>
            )}
            {/* Registration / technical data */}
            <div className="ficha-page-break mt-6 grid grid-cols-1 gap-x-10 gap-y-1 border-t border-gray-200 pt-4 sm:grid-cols-2">
              <div>
                <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-[hsl(180,70%,18%)]">
                  Datos de Registro
                </h3>
                <DataRow label="Código" value={property.propertyCode} />
                <DataRow label="Destacada" value={property.featured ? "Sí" : "No"} />
                <DataRow label="Fecha de registro" value={formatDate(property.createdAt)} />
                <DataRow label="Última actualización" value={formatDate(property.updatedAt)} />
              </div>
              <div>
                <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-[hsl(180,70%,18%)]">
                  Ubicación
                </h3>
                {property.latitude != null && property.longitude != null && (
                  <DataRow label="Coordenadas" value={`${property.latitude}, ${property.longitude}`} />
                )}
                {property.mapsUrl ? (
                  <DataRow
                    label="Mapa"
                    value={
                      <a href={property.mapsUrl} className="text-[hsl(180,70%,18%)] underline" target="_blank" rel="noreferrer">
                        Ver ubicación
                      </a>
                    }
                  />
                ) : (
                  <DataRow label="Mapa" value="No disponible" />
                )}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-2 border-t border-gray-200 bg-gray-50 px-8 py-4 text-center text-xs text-gray-500">
            <p className="font-semibold text-[hsl(180,70%,18%)]">Alto Propiedades</p>
            <p>Especialistas en remates bancarios e inversión inmobiliaria en México — altopropiedades.com</p>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
