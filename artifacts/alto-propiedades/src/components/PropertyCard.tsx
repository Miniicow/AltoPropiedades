import { Property } from "@workspace/api-client-react";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Bed, Bath, Maximize, TrendingDown } from "lucide-react";
import { Link } from "wouter";
import { PROPERTY_TYPES, JUDICIAL_STATUSES } from "@/lib/constants";
import { formatCurrency } from "@/lib/format";

interface PropertyCardProps {
  property: Property;
}

export function PropertyCard({ property }: PropertyCardProps) {
  const imageUrl = property.images?.[0] ? `/api/storage${property.images[0]}` : "https://images.unsplash.com/photo-1560518883-ce09059eeffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80";

  return (
    <Link href={`/propiedades/${property.id}`}>
      <Card className="overflow-hidden cursor-pointer group hover:shadow-lg transition-all duration-300 border-border/50 bg-card h-full flex flex-col">
        <div className="relative aspect-[4/3] overflow-hidden">
          <img
            src={imageUrl}
            alt={property.title}
            className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute top-3 left-3 flex flex-col gap-2">
            <Badge variant="secondary" className="bg-secondary/90 text-secondary-foreground hover:bg-secondary backdrop-blur-sm shadow-sm font-medium">
              {JUDICIAL_STATUSES[property.judicialStatus]}
            </Badge>
            {property.featured && (
              <Badge className="bg-primary/90 text-primary-foreground hover:bg-primary backdrop-blur-sm shadow-sm">
                Destacada
              </Badge>
            )}
          </div>
          <div className="absolute bottom-3 right-3">
            <Badge variant="outline" className="bg-background/90 text-foreground backdrop-blur-sm shadow-sm border-none">
              {PROPERTY_TYPES[property.propertyType]}
            </Badge>
          </div>
        </div>
        
        <CardHeader className="p-4 pb-2">
          <div className="flex justify-between items-start gap-4">
            <div>
              <h3 className="font-bold text-lg leading-tight line-clamp-1 group-hover:text-primary transition-colors">
                {property.title}
              </h3>
              <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1 line-clamp-1">
                <MapPin className="h-3 w-3 shrink-0" />
                {property.city}, {property.state}
              </p>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="p-4 py-2 flex-1">
          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-4">
            {property.bedrooms != null && (
              <div className="flex items-center gap-1.5" title="Recámaras">
                <Bed className="h-4 w-4" />
                <span>{property.bedrooms}</span>
              </div>
            )}
            {property.bathrooms != null && (
              <div className="flex items-center gap-1.5" title="Baños">
                <Bath className="h-4 w-4" />
                <span>{property.bathrooms}</span>
              </div>
            )}
            {property.areaSqm != null && (
              <div className="flex items-center gap-1.5" title="Construcción">
                <Maximize className="h-4 w-4" />
                <span>{property.areaSqm} m²</span>
              </div>
            )}
          </div>
        </CardContent>

        <CardFooter className="p-4 pt-0 border-t bg-muted/20 flex flex-col items-start gap-1 mt-auto">
          <div className="w-full flex items-end justify-between mt-3">
            <div>
              {property.originalPrice && property.discount ? (
                <div className="flex flex-col">
                  <span className="text-xs text-muted-foreground line-through decoration-destructive/50">
                    {formatCurrency(property.originalPrice)}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-xl font-bold text-primary">
                      {formatCurrency(property.price)}
                    </span>
                    <Badge variant="destructive" className="text-[10px] px-1.5 py-0 h-5 flex items-center gap-0.5">
                      <TrendingDown className="h-3 w-3" />
                      -{property.discount}%
                    </Badge>
                  </div>
                </div>
              ) : (
                <span className="text-xl font-bold text-primary">
                  {formatCurrency(property.price)}
                </span>
              )}
            </div>
            <span className="text-sm font-medium text-secondary group-hover:underline underline-offset-4 decoration-2">
              Ver Detalles
            </span>
          </div>
        </CardFooter>
      </Card>
    </Link>
  );
}
