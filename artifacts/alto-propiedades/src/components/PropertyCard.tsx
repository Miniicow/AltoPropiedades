import { Property } from "@workspace/api-client-react";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Bed, Bath, Maximize, TrendingDown, ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "wouter";
import { PROPERTY_TYPES, JUDICIAL_STATUSES } from "@/lib/constants";
import { formatCurrency, formatPrice } from "@/lib/format";
import { useState, useCallback } from "react";

interface PropertyCardProps {
  property: Property;
}

export function PropertyCard({ property }: PropertyCardProps) {
  const images = property.images && property.images.length > 0
    ? property.images.map(img => `/api/storage${img}`)
    : ["https://images.unsplash.com/photo-1560518883-ce09059eeffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"];
  
  const [currentIndex, setCurrentIndex] = useState(0);
  const hasMultiple = images.length > 1;

  const goTo = useCallback((e: React.MouseEvent, direction: "prev" | "next") => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentIndex(prev => {
      if (direction === "next") return prev >= images.length - 1 ? 0 : prev + 1;
      return prev <= 0 ? images.length - 1 : prev - 1;
    });
  }, [images.length]);

  const goToDot = useCallback((e: React.MouseEvent, index: number) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentIndex(index);
  }, []);

  return (
    <Link href={`/propiedades/${property.id}`}>
      <Card className="overflow-hidden cursor-pointer group hover:shadow-xl transition-all duration-500 border-border/40 bg-card h-full flex flex-col rounded-2xl">
        <div className="relative aspect-[4/3] overflow-hidden">
          <img
            src={images[currentIndex]}
            alt={property.title}
            className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-700 ease-out"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          
          {hasMultiple && (
            <>
              <button
                type="button"
                aria-label="Imagen anterior"
                onClick={(e) => goTo(e, "prev")}
                className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Imagen siguiente"
                onClick={(e) => goTo(e, "next")}
                className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
                {images.length <= 5 ? images.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    aria-label={`Ir a imagen ${i + 1}`}
                    onClick={(e) => goToDot(e, i)}
                    className={`w-2 h-2 rounded-full transition-all duration-300 ${i === currentIndex ? "bg-white scale-110" : "bg-white/50 hover:bg-white/80"}`}
                  />
                )) : (
                  <span className="text-white text-xs bg-black/50 px-2 py-0.5 rounded-full backdrop-blur-sm">
                    {currentIndex + 1} / {images.length}
                  </span>
                )}
              </div>
            </>
          )}

          {property.status === "vendido" && (
            <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/45">
              <span className="rotate-[-8deg] rounded-md bg-red-600 px-6 py-2 text-lg font-extrabold uppercase tracking-widest text-white shadow-lg ring-2 ring-white/80">
                Vendido
              </span>
            </div>
          )}
          <div className="absolute top-3 left-3 flex flex-col gap-2">
            <Badge className="bg-secondary/95 text-secondary-foreground hover:bg-secondary backdrop-blur-sm shadow-sm font-medium text-xs rounded-full px-3">
              {JUDICIAL_STATUSES[property.judicialStatus]}
            </Badge>
            {property.featured && (
              <Badge className="bg-primary/90 text-primary-foreground hover:bg-primary backdrop-blur-sm shadow-sm text-xs rounded-full px-3">
                Destacada
              </Badge>
            )}
          </div>
          <div className="absolute bottom-3 right-3">
            <Badge variant="outline" className="bg-white/90 text-foreground backdrop-blur-sm shadow-sm border-none text-xs rounded-full px-3">
              {PROPERTY_TYPES[property.propertyType]}
            </Badge>
          </div>
          {property.discount != null && Number(property.discount) > 30 && (
            <div className="absolute top-3 right-3 z-10">
              <div className="flex flex-col items-center justify-center w-16 h-16 rounded-full bg-red-600 text-white shadow-lg ring-2 ring-white/80">
                <span className="text-lg font-extrabold leading-none">-{Number(property.discount)}%</span>
                <span className="text-[8px] font-semibold tracking-widest uppercase mt-0.5">Descuento</span>
              </div>
            </div>
          )}
        </div>
        
        <CardHeader className="p-5 pb-2">
          <div className="flex justify-between items-start gap-4">
            <div>
              <h3 className="font-semibold text-base leading-tight line-clamp-1 group-hover:text-secondary transition-colors duration-300">
                {property.title}
              </h3>
              <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1.5 line-clamp-1 font-light">
                <MapPin className="h-3.5 w-3.5 shrink-0" />
                {property.city}, {property.state}
              </p>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="px-5 py-2 flex-1">
          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            {property.bedrooms != null && (
              <div className="flex items-center gap-1.5" title="Recámaras">
                <Bed className="h-4 w-4" />
                <span className="font-light">{property.bedrooms}</span>
              </div>
            )}
            {property.bathrooms != null && (
              <div className="flex items-center gap-1.5" title="Baños">
                <Bath className="h-4 w-4" />
                <span className="font-light">{property.bathrooms}</span>
              </div>
            )}
            {property.areaSqm != null && (
              <div className="flex items-center gap-1.5" title="Construcción">
                <Maximize className="h-4 w-4" />
                <span className="font-light">{property.areaSqm} m²</span>
              </div>
            )}
          </div>
        </CardContent>

        <CardFooter className="p-5 pt-3 border-t border-border/30 flex flex-col items-start gap-1 mt-auto">
          <div className="w-full flex items-end justify-between">
            <div>
              {property.originalPrice && property.discount ? (
                <div className="flex flex-col">
                  <span className="text-xs text-muted-foreground line-through decoration-destructive/50 font-light">
                    {formatCurrency(property.originalPrice)}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-xl font-bold text-foreground">
                      {formatPrice(property.price)}
                    </span>
                    <Badge className="text-[10px] px-1.5 py-0 h-5 flex items-center gap-0.5 rounded-full bg-emerald-700 text-white hover:bg-emerald-700">
                      <TrendingDown className="h-3 w-3" />
                      -{property.discount}%
                    </Badge>
                  </div>
                </div>
              ) : (
                <span className="text-xl font-bold text-foreground">
                  {formatPrice(property.price)}
                </span>
              )}
            </div>
            <span className="text-xs font-semibold px-4 py-2 rounded-full border border-primary/20 text-primary bg-primary/5 group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-300">
              Ver más
            </span>
          </div>
        </CardFooter>
      </Card>
    </Link>
  );
}
