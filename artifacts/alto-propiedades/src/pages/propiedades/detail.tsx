import { Layout } from "@/components/layout/Layout";
import { useGetProperty, getGetPropertyQueryKey, useCreateLead } from "@workspace/api-client-react";
import { useParams } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { PROPERTY_TYPES, JUDICIAL_STATUSES, PRODUCTO_VENTA } from "@/lib/constants";
import { formatCurrency, formatPrice, formatDate } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { MapPin, Bed, Bath, Maximize, CheckCircle2, ChevronLeft, ChevronRight, Building, ArrowRight, X } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import useEmblaCarousel from "embla-carousel-react";
import { useState, useCallback, useEffect, useMemo } from "react";

function extractMapQuery(mapsUrl: string): string | null {
  try {
    const coordsFromAt = mapsUrl.match(/@(-?\d+\.?\d*),(-?\d+\.?\d*)/);
    if (coordsFromAt) {
      return `${coordsFromAt[1]},${coordsFromAt[2]}`;
    }

    const coordsFromQ = mapsUrl.match(/[?&]q=(-?\d+\.?\d*),(-?\d+\.?\d*)/);
    if (coordsFromQ) {
      return `${coordsFromQ[1]},${coordsFromQ[2]}`;
    }

    const urlObj = new URL(mapsUrl);

    const qParam = urlObj.searchParams.get("q");
    if (qParam && qParam.trim()) {
      return qParam.trim();
    }

    const placeMatch = mapsUrl.match(/\/maps\/place\/([^/@]+)/);
    if (placeMatch) {
      return decodeURIComponent(placeMatch[1].replace(/\+/g, " "));
    }

    const searchMatch = mapsUrl.match(/\/maps\/search\/([^/]+)/);
    if (searchMatch) {
      return decodeURIComponent(searchMatch[1].replace(/\+/g, " "));
    }
  } catch {
  }
  return null;
}

const leadSchema = z.object({
  name: z.string().min(2, "Nombre requerido"),
  email: z.string().email("Correo inválido"),
  phone: z.string().min(10, "Teléfono de 10 dígitos").max(15, "Teléfono muy largo"),
  message: z.string().min(10, "Mensaje muy corto"),
});

function MapEmbed({ property }: { property: { mapsUrl?: string | null; latitude?: number | null; longitude?: number | null; address: string; city: string; state: string } }) {
  const embedSrc = useMemo(() => {
    if (property.latitude != null && property.longitude != null) {
      return `https://maps.google.com/maps?q=${property.latitude},${property.longitude}&t=&z=16&ie=UTF8&iwloc=&output=embed`;
    }
    if (property.mapsUrl) {
      if (property.mapsUrl.includes("/embed")) {
        return property.mapsUrl;
      }
      const extracted = extractMapQuery(property.mapsUrl);
      if (extracted) {
        return `https://maps.google.com/maps?q=${encodeURIComponent(extracted)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
      }
    }
    return `https://maps.google.com/maps?q=${encodeURIComponent(`${property.address}, ${property.city}, ${property.state}, México`)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
  }, [property.mapsUrl, property.latitude, property.longitude, property.address, property.city, property.state]);

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Ubicación</h2>
      <div className="rounded-xl border overflow-hidden">
        <iframe
          width="100%"
          height="350"
          style={{ border: 0 }}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          src={embedSrc}
          allowFullScreen
        />
      </div>
      <div className="flex items-center gap-2 mt-3 text-sm text-muted-foreground">
        <MapPin className="h-4 w-4" />
        <span>{property.address}, {property.city}, {property.state}</span>
      </div>
    </div>
  );
}

export default function PropertyDetail() {
  const { id } = useParams<{ id: string }>();
  const { toast } = useToast();
  const propertyId = parseInt(id, 10);

  const { data: property, isLoading, error } = useGetProperty(propertyId, {
    query: {
      enabled: !!propertyId && !isNaN(propertyId),
      queryKey: getGetPropertyQueryKey(propertyId),
    }
  });

  const createLead = useCreateLead({
    mutation: {
      onSuccess: () => {
        toast({
          title: "Mensaje enviado",
          description: "Un asesor se pondrá en contacto contigo pronto.",
        });
        form.reset();
      },
      onError: () => {
        toast({
          title: "Error",
          description: "Hubo un problema al enviar tu mensaje. Intenta de nuevo.",
          variant: "destructive",
        });
      }
    }
  });

  const form = useForm<z.infer<typeof leadSchema>>({
    resolver: zodResolver(leadSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      message: "Hola, me interesa recibir más información sobre esta propiedad.",
    },
  });

  function onSubmit(values: z.infer<typeof leadSchema>) {
    createLead.mutate({
      data: {
        ...values,
        propertyId,
      }
    });
  }

  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });
  const [selectedImage, setSelectedImage] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    const onSelect = () => setSelectedImage(emblaApi.selectedScrollSnap());
    emblaApi.on("select", onSelect);
    return () => { emblaApi.off("select", onSelect); };
  }, [emblaApi]);

  const scrollTo = useCallback((index: number) => {
    emblaApi?.scrollTo(index);
    setSelectedImage(index);
  }, [emblaApi]);

  if (isLoading) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-8">
          <Skeleton className="h-8 w-32 mb-8" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <Skeleton className="h-[400px] w-full rounded-xl" />
              <Skeleton className="h-12 w-3/4" />
              <Skeleton className="h-24 w-full" />
            </div>
            <div className="space-y-6">
              <Skeleton className="h-[400px] w-full rounded-xl" />
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (error || !property) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-24 text-center">
          <h2 className="text-2xl font-bold mb-4">Propiedad no encontrada</h2>
          <p className="text-muted-foreground mb-8">La propiedad que buscas no existe o ha sido removida.</p>
          <Link href="/propiedades">
            <Button>Volver al catálogo</Button>
          </Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="bg-muted/30 py-4 border-b">
        <div className="container mx-auto px-4">
          <Link href="/propiedades" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
            <ChevronLeft className="h-4 w-4 mr-1" />
            Volver a resultados
          </Link>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Header Info */}
            <div>
              <div className="flex flex-wrap gap-2 mb-4">
                <Badge variant="secondary" className="bg-secondary/20 text-secondary-foreground hover:bg-secondary/30">
                  {JUDICIAL_STATUSES[property.judicialStatus]}
                </Badge>
                {property.productoVenta && (
                  <Badge variant="outline">
                    {PRODUCTO_VENTA[property.productoVenta]}
                  </Badge>
                )}
                <Badge variant="outline">
                  {PROPERTY_TYPES[property.propertyType]}
                </Badge>
                {property.featured && (
                  <Badge className="bg-primary text-primary-foreground">Destacada</Badge>
                )}
              </div>
              <h1 className="text-3xl md:text-4xl font-serif font-bold text-primary mb-3">
                {property.title}
              </h1>
              <p className="text-lg text-muted-foreground flex items-center gap-2">
                <MapPin className="h-5 w-5 shrink-0" />
                {property.address}, {property.city}, {property.state}
              </p>
            </div>

            {/* Gallery */}
            <div className="rounded-xl overflow-hidden bg-card border">
              {property.images && property.images.length > 0 ? (
                <div className="relative">
                  <div className="overflow-hidden" ref={emblaRef}>
                    <div className="flex">
                      {property.images.map((img, i) => (
                        <div className="flex-[0_0_100%] min-w-0" key={i}>
                          <img 
                            src={`/api/storage${img}`} 
                            alt={`Imagen ${i+1}`} 
                            className="w-full aspect-[16/9] object-cover cursor-pointer"
                            onClick={() => setLightboxOpen(true)}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                  {property.images.length > 1 && (
                    <>
                      <button onClick={scrollPrev} className="absolute left-3 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white rounded-full p-2 transition-colors z-10">
                        <ChevronLeft className="h-5 w-5" />
                      </button>
                      <button onClick={scrollNext} className="absolute right-3 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white rounded-full p-2 transition-colors z-10">
                        <ChevronRight className="h-5 w-5" />
                      </button>
                      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-black/50 text-white text-xs px-3 py-1 rounded-full backdrop-blur-sm">
                        {selectedImage + 1} / {property.images.length}
                      </div>
                    </>
                  )}
                  {property.discount != null && Number(property.discount) > 30 && (
                    <div className="absolute top-4 right-4 z-10">
                      <div className="flex flex-col items-center justify-center w-20 h-20 rounded-full bg-red-600 text-white shadow-lg ring-2 ring-white/80">
                        <span className="text-2xl font-extrabold leading-none">-{Number(property.discount)}%</span>
                        <span className="text-[9px] font-semibold tracking-widest uppercase mt-0.5">Descuento</span>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="aspect-[16/9] flex items-center justify-center bg-muted">
                  <Building className="h-16 w-16 text-muted-foreground/30" />
                </div>
              )}
            </div>

            {/* Thumbnails */}
            {property.images && property.images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-2 -mt-4">
                {property.images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => scrollTo(i)}
                    className={`flex-shrink-0 w-20 h-16 rounded-lg overflow-hidden border-2 transition-all duration-200 ${i === selectedImage ? "border-secondary ring-1 ring-secondary/50 opacity-100" : "border-transparent opacity-60 hover:opacity-100"}`}
                  >
                    <img src={`/api/storage${img}`} alt={`Miniatura ${i+1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            {/* Lightbox */}
            {lightboxOpen && property.images && property.images.length > 0 && (
              <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center" onClick={() => setLightboxOpen(false)}>
                <button onClick={() => setLightboxOpen(false)} className="absolute top-4 right-4 text-white/80 hover:text-white z-50">
                  <X className="h-8 w-8" />
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); setSelectedImage(prev => prev <= 0 ? property.images!.length - 1 : prev - 1); }}
                  className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/20 text-white rounded-full p-3 transition-colors z-50"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); setSelectedImage(prev => prev >= property.images!.length - 1 ? 0 : prev + 1); }}
                  className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/20 text-white rounded-full p-3 transition-colors z-50"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
                <img
                  src={`/api/storage${property.images[selectedImage]}`}
                  alt={`Imagen ${selectedImage + 1}`}
                  className="max-h-[85vh] max-w-[90vw] object-contain"
                  onClick={(e) => e.stopPropagation()}
                />
                <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-white/80 text-sm">
                  {selectedImage + 1} / {property.images.length}
                </div>
              </div>
            )}

            {/* Details Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-6 bg-card border rounded-xl">
              {property.bedrooms != null && (
                <div className="flex flex-col gap-1">
                  <span className="text-sm text-muted-foreground flex items-center gap-1"><Bed className="h-4 w-4"/> Recámaras</span>
                  <span className="text-lg font-bold">{property.bedrooms}</span>
                </div>
              )}
              {property.bathrooms != null && (
                <div className="flex flex-col gap-1">
                  <span className="text-sm text-muted-foreground flex items-center gap-1"><Bath className="h-4 w-4"/> Baños</span>
                  <span className="text-lg font-bold">{property.bathrooms}</span>
                </div>
              )}
              {property.parkingSpaces != null && (
                <div className="flex flex-col gap-1">
                  <span className="text-sm text-muted-foreground">Estacionamientos</span>
                  <span className="text-lg font-bold">{property.parkingSpaces}</span>
                </div>
              )}
              {property.areaSqm != null && (
                <div className="flex flex-col gap-1">
                  <span className="text-sm text-muted-foreground flex items-center gap-1"><Maximize className="h-4 w-4"/> Construcción</span>
                  <span className="text-lg font-bold">{property.areaSqm} m²</span>
                </div>
              )}
              {property.lotSizeSqm != null && (
                <div className="flex flex-col gap-1">
                  <span className="text-sm text-muted-foreground">Terreno</span>
                  <span className="text-lg font-bold">{property.lotSizeSqm} m²</span>
                </div>
              )}
            </div>

            {/* Description */}
            <div>
              <h2 className="text-2xl font-bold mb-4">Descripción</h2>
              <div className="prose max-w-none text-muted-foreground whitespace-pre-wrap">
                {property.description}
              </div>
            </div>

            {/* Features */}
            {property.features && property.features.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold mb-4">Características</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {property.features.map((feature, i) => (
                    <div key={i} className="flex items-center gap-2 text-muted-foreground">
                      <CheckCircle2 className="h-5 w-5 text-secondary shrink-0" />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Google Maps Embed */}
            <MapEmbed property={property} />

          </div>

          {/* Sidebar / CTA */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              
              {/* Pricing Card */}
              <Card className="border-primary/20 shadow-lg">
                <CardHeader className="bg-primary/5 pb-4">
                  <CardTitle className="text-sm text-muted-foreground font-normal">Precio de Oportunidad</CardTitle>
                  <div className="mt-2">
                    <div className="text-3xl md:text-4xl font-bold text-primary mb-1">
                      {formatPrice(property.price)}
                    </div>
                    {property.originalPrice && property.discount && (
                      <div className="flex items-center justify-between text-sm">
                        <span className="line-through text-muted-foreground">
                          Valor comercial: {formatCurrency(property.originalPrice)}
                        </span>
                        <Badge className="font-bold bg-emerald-600 text-white hover:bg-emerald-600">
                          Ahorras {property.discount}%
                        </Badge>
                      </div>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="bg-primary/10 text-primary p-4 rounded-lg mb-6 flex items-center gap-3">
                    <Building className="h-5 w-5 shrink-0" />
                    <div className="text-sm font-medium">
                      <span className="text-muted-foreground">ID Propiedad:</span>{" "}
                      <span className="font-bold tracking-wide">{property.propertyCode}</span>
                    </div>
                  </div>

                  <h3 className="font-bold mb-4">Solicitar Información</h3>
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                      <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              <Input placeholder="Nombre completo" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              <Input type="email" placeholder="Correo electrónico" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="phone"
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              <Input placeholder="Teléfono a 10 dígitos" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="message"
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              <Textarea 
                                placeholder="Mensaje" 
                                className="min-h-[100px] resize-none" 
                                {...field} 
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <Button 
                        type="submit" 
                        className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/90 h-12 text-base font-bold"
                        disabled={createLead.isPending}
                      >
                        {createLead.isPending ? "Enviando..." : "Contactar Asesor"}
                        {!createLead.isPending && <ArrowRight className="ml-2 h-4 w-4" />}
                      </Button>
                      <p className="text-xs text-center text-muted-foreground mt-2">
                        Al enviar, aceptas nuestros términos y aviso de privacidad.
                      </p>
                    </form>
                  </Form>
                </CardContent>
              </Card>

            </div>
          </div>

        </div>
      </div>
    </Layout>
  );
}
