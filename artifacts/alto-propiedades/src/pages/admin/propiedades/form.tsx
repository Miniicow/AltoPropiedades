import { AdminLayout } from "@/components/admin/AdminLayout";
import { useAdminGetProperty, getAdminGetPropertyQueryKey, useAdminCreateProperty, useAdminUpdateProperty, useRequestUploadUrl, CreatePropertyBodyPropertyType, CreatePropertyBodyJudicialStatus, CreatePropertyBodyProductoVenta, CreatePropertyBodyStatus } from "@workspace/api-client-react";
import { useParams, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { PROPERTY_TYPES, JUDICIAL_STATUSES, PRODUCTO_VENTA, PROPERTY_STATUSES } from "@/lib/constants";
import { useEffect, useState } from "react";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent } from "@/components/ui/card";
import { X, Upload, Loader2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

function CurrencyInput({ value, onChange, placeholder }: { value: number | null | undefined; onChange: (v: number | null) => void; placeholder?: string }) {
  const formatNum = (n: number) => n.toLocaleString("en-US");
  const [display, setDisplay] = useState(() => {
    if (value != null && value !== 0) return formatNum(value);
    return "";
  });

  useEffect(() => {
    if (value == null || value === 0) {
      setDisplay("");
      return;
    }
    const digits = display.replace(/\D/g, "");
    if (Number(digits) !== value) {
      setDisplay(formatNum(value));
    }
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(/\D/g, "");
    if (digits === "") {
      setDisplay("");
      onChange(null);
      return;
    }
    const num = Number(digits);
    setDisplay(digits);
    onChange(num);
  };

  const handleBlur = () => {
    const digits = display.replace(/\D/g, "");
    if (digits === "") {
      setDisplay("");
      return;
    }
    setDisplay(formatNum(Number(digits)));
  };

  return <Input value={display} onChange={handleChange} onBlur={handleBlur} placeholder={placeholder} inputMode="numeric" />;
}

const propertySchema = z.object({
  propertyCode: z.string().min(1, "ID de propiedad requerido"),
  title: z.string().min(5, "Título requerido"),
  description: z.string().min(10, "Descripción requerida"),
  propertyType: z.nativeEnum(CreatePropertyBodyPropertyType),
  state: z.string().min(2, "Estado requerido"),
  city: z.string().min(2, "Ciudad requerida"),
  address: z.string().min(5, "Dirección requerida"),
  mapsUrl: z.string().url("Enlace inválido").optional().or(z.literal("")),
  price: z.coerce.number().positive("El precio debe ser mayor a 0").nullable(),
  originalPrice: z.coerce.number().optional().nullable(),
  discount: z.coerce.number().optional().nullable(),
  bedrooms: z.coerce.number().optional().nullable(),
  bathrooms: z.coerce.number().optional().nullable(),
  parkingSpaces: z.coerce.number().optional().nullable(),
  areaSqm: z.coerce.number().optional().nullable(),
  lotSizeSqm: z.coerce.number().optional().nullable(),
  judicialStatus: z.nativeEnum(CreatePropertyBodyJudicialStatus),
  productoVenta: z.nativeEnum(CreatePropertyBodyProductoVenta).nullable().optional(),
  images: z.array(z.string()).default([]),
  features: z.array(z.string()).default([]),
  featured: z.boolean().default(false),
  status: z.nativeEnum(CreatePropertyBodyStatus).default(CreatePropertyBodyStatus.activo),
  isActive: z.boolean().default(true),
});

export default function AdminPropiedadesForm() {
  const { id } = useParams<{ id: string }>();
  const isEditing = !!id && id !== "nueva";
  const propertyId = parseInt(id || "0", 10);
  const [, setLocation] = useLocation();
  const returnTo = `/admin/propiedades${window.location.search}`;
  const { toast } = useToast();
  
  const [featureInput, setFeatureInput] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadProgress, setUploadProgress] = useState("");

  const { data: property, isLoading: isLoadingProperty } = useAdminGetProperty(propertyId, {
    query: { enabled: isEditing, queryKey: getAdminGetPropertyQueryKey(propertyId) }
  });

  const createMutation = useAdminCreateProperty({
    mutation: {
      onSuccess: () => {
        toast({ title: "Propiedad creada exitosamente" });
        setLocation(returnTo);
      },
      onError: () => toast({ title: "Error al crear", variant: "destructive" })
    }
  });

  const updateMutation = useAdminUpdateProperty({
    mutation: {
      onSuccess: () => {
        toast({ title: "Propiedad actualizada" });
        setLocation(returnTo);
      },
      onError: () => toast({ title: "Error al actualizar", variant: "destructive" })
    }
  });

  const requestUploadUrl = useRequestUploadUrl();

  const form = useForm<z.infer<typeof propertySchema>>({
    resolver: zodResolver(propertySchema),
    defaultValues: {
      propertyCode: "",
      title: "",
      description: "",
      propertyType: CreatePropertyBodyPropertyType.casa,
      state: "",
      city: "",
      address: "",
      mapsUrl: "",
      price: null,
      originalPrice: null,
      discount: null,
      bedrooms: null,
      bathrooms: null,
      parkingSpaces: null,
      areaSqm: null,
      lotSizeSqm: null,
      judicialStatus: CreatePropertyBodyJudicialStatus.en_proceso,
      productoVenta: null,
      images: [],
      features: [],
      featured: false,
      status: CreatePropertyBodyStatus.activo,
      isActive: true,
    }
  });

  useEffect(() => {
    if (isEditing && property) {
      form.reset({
        ...property,
        // Ensure nulls aren't undefined
        originalPrice: property.originalPrice ?? null,
        discount: property.discount ?? null,
        bedrooms: property.bedrooms ?? null,
        bathrooms: property.bathrooms ?? null,
        parkingSpaces: property.parkingSpaces ?? null,
        areaSqm: property.areaSqm ?? null,
        lotSizeSqm: property.lotSizeSqm ?? null,
        features: property.features ?? [],
        mapsUrl: property.mapsUrl ?? "",
        productoVenta: property.productoVenta ?? null,
      });
    }
  }, [property, isEditing, form]);

  const onSubmit = (values: z.infer<typeof propertySchema>) => {
    const payload = {
      ...values,
      mapsUrl: values.mapsUrl?.trim() || null,
    };
    if (isEditing) {
      updateMutation.mutate({ id: propertyId, data: payload });
    } else {
      createMutation.mutate({ data: payload });
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploadingImage(true);
    const fileList = Array.from(files);
    let uploaded = 0;
    let failed = 0;

    for (const file of fileList) {
      setUploadProgress(`${uploaded + failed + 1} de ${fileList.length}`);
      try {
        const { uploadURL, objectPath } = await requestUploadUrl.mutateAsync({
          data: {
            name: file.name,
            size: file.size,
            contentType: file.type
          }
        });

        const response = await fetch(uploadURL, {
          method: "PUT",
          headers: { "Content-Type": file.type },
          body: file,
        });

        if (!response.ok) throw new Error("Fallo al subir imagen");

        const currentImages = form.getValues("images");
        form.setValue("images", [...currentImages, objectPath]);
        uploaded++;
      } catch {
        failed++;
      }
    }

    if (failed > 0) {
      toast({ title: `${failed} imagen(es) no se pudieron subir`, variant: "destructive" });
    }
    if (uploaded > 0 && fileList.length > 1) {
      toast({ title: `${uploaded} imagen(es) subidas exitosamente` });
    }

    setUploadingImage(false);
    setUploadProgress("");
    if (e.target) e.target.value = '';
  };

  const addFeature = () => {
    if (featureInput.trim()) {
      const current = form.getValues("features");
      const newFeatures = featureInput.split(",").map((s) => s.trim()).filter(Boolean);
      form.setValue("features", [...current, ...newFeatures]);
      setFeatureInput("");
    }
  };

  const removeFeature = (index: number) => {
    const current = form.getValues("features");
    form.setValue("features", current.filter((_, i) => i !== index));
  };

  const removeImage = (index: number) => {
    const current = form.getValues("images");
    form.setValue("images", current.filter((_, i) => i !== index));
  };

  const watchedPrice = form.watch("price");
  const watchedOriginalPrice = form.watch("originalPrice");

  useEffect(() => {
    const p = Number(watchedPrice);
    const op = Number(watchedOriginalPrice);
    if (p > 0 && op > 0) {
      const disc = Math.round((1 - p / op) * 100);
      form.setValue("discount", disc > 0 ? disc : null);
    }
  }, [watchedPrice, watchedOriginalPrice, form]);

  const isSaving = createMutation.isPending || updateMutation.isPending;

  if (isEditing && isLoadingProperty) {
    return (
      <AdminLayout>
        <div className="space-y-6">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-[600px] w-full" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight text-primary">
          {isEditing ? "Editar Propiedad" : "Nueva Propiedad"}
        </h1>
        <Button variant="outline" onClick={() => setLocation(returnTo)}>
          Cancelar
        </Button>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 max-w-4xl">
          
          <Card>
            <CardContent className="p-6 space-y-6">
              <div className="flex items-center justify-between border-b pb-4">
                <div className="space-y-0.5">
                  <h2 className="text-xl font-bold">Información Principal</h2>
                  <p className="text-sm text-muted-foreground">Datos generales de la propiedad.</p>
                </div>
                <div className="flex items-center gap-3">
                  <FormField
                    control={form.control}
                    name="isActive"
                    render={({ field }) => (
                      <FormItem className="flex items-center gap-2 space-y-0 bg-emerald-50 p-3 rounded-lg border border-emerald-200">
                        <FormControl>
                          <Switch checked={field.value} onCheckedChange={field.onChange} />
                        </FormControl>
                        <FormLabel className="font-bold text-emerald-700 cursor-pointer m-0">Publicada</FormLabel>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="status"
                    render={({ field }) => (
                      <FormItem className="flex items-center gap-2 space-y-0">
                        <FormLabel className="m-0 text-sm font-medium">Estado</FormLabel>
                        <Select onValueChange={(val) => { if (val !== "") field.onChange(val); }} value={field.value}>
                          <FormControl>
                            <SelectTrigger className="w-[130px]"><SelectValue /></SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {Object.entries(PROPERTY_STATUSES).map(([val, label]) => (
                              <SelectItem key={val} value={val}>{label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="featured"
                    render={({ field }) => (
                      <FormItem className="flex items-center gap-2 space-y-0 bg-primary/5 p-3 rounded-lg border border-primary/20">
                        <FormControl>
                          <Switch checked={field.value} onCheckedChange={field.onChange} />
                        </FormControl>
                        <FormLabel className="font-bold text-primary cursor-pointer m-0">Destacar en Inicio</FormLabel>
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="propertyCode"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>ID Propiedad</FormLabel>
                      <FormControl><Input placeholder="Ej: AP-001" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div />
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem className="md:col-span-2">
                      <FormLabel>Título</FormLabel>
                      <FormControl><Input {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="propertyType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tipo de Propiedad</FormLabel>
                      <Select onValueChange={(val) => { if (val !== "") field.onChange(val); }} value={field.value}>
                        <FormControl>
                          <SelectTrigger><SelectValue placeholder="Seleccione" /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {Object.entries(PROPERTY_TYPES).map(([val, label]) => (
                            <SelectItem key={val} value={val}>{label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="judicialStatus"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Estatus Jurídico</FormLabel>
                      <Select onValueChange={(val) => { if (val !== "") field.onChange(val); }} value={field.value}>
                        <FormControl>
                          <SelectTrigger><SelectValue placeholder="Seleccione" /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {Object.entries(JUDICIAL_STATUSES).map(([val, label]) => (
                            <SelectItem key={val} value={val}>{label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="productoVenta"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Producto de Venta</FormLabel>
                      <Select onValueChange={(val) => { if (val !== "") field.onChange(val === "none" ? null : val); }} value={field.value ?? "none"}>
                        <FormControl>
                          <SelectTrigger><SelectValue placeholder="Seleccione" /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="none">Sin especificar</SelectItem>
                          {Object.entries(PRODUCTO_VENTA).map(([val, label]) => (
                            <SelectItem key={val} value={val}>{label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem className="md:col-span-2">
                      <FormLabel>Descripción Completa</FormLabel>
                      <FormControl><Textarea className="min-h-[150px]" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 space-y-6">
              <div className="border-b pb-4">
                <h2 className="text-xl font-bold">Ubicación</h2>
              </div>
              <div className="grid gap-6 md:grid-cols-2">
                <FormField control={form.control} name="state" render={({ field }) => (
                  <FormItem><FormLabel>Estado</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                )}/>
                <FormField control={form.control} name="city" render={({ field }) => (
                  <FormItem><FormLabel>Ciudad / Municipio</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                )}/>
                <FormField control={form.control} name="address" render={({ field }) => (
                  <FormItem className="md:col-span-2"><FormLabel>Dirección / Colonia</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                )}/>
                <FormField control={form.control} name="mapsUrl" render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    <FormLabel>Enlace de Google Maps (opcional)</FormLabel>
                    <FormControl><Input placeholder="https://maps.google.com/..." {...field} /></FormControl>
                    <p className="text-xs text-muted-foreground">Si pegas un enlace de Google Maps, se mostrará el mapa de ese enlace en vez de buscar por dirección.</p>
                    <FormMessage />
                  </FormItem>
                )}/>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 space-y-6">
              <div className="border-b pb-4">
                <h2 className="text-xl font-bold">Valores y Dimensiones</h2>
              </div>
              <div className="grid gap-6 md:grid-cols-3">
                <FormField control={form.control} name="price" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Precio de Venta (Opcional)</FormLabel>
                    <FormControl><CurrencyInput value={field.value} onChange={(v) => field.onChange(v ?? null)} placeholder="Ej: 2,500,000" /></FormControl>
                    <FormDescription>Sin precio, la propiedad se guarda como borrador y no se publica.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}/>
                <FormField control={form.control} name="originalPrice" render={({ field }) => (
                  <FormItem><FormLabel>Valor Comercial (Opcional)</FormLabel><FormControl><CurrencyInput value={field.value} onChange={field.onChange} placeholder="Ej: 3,500,000" /></FormControl><FormMessage /></FormItem>
                )}/>
                <FormField control={form.control} name="discount" render={({ field }) => (
                  <FormItem><FormLabel>% Descuento</FormLabel><FormControl><Input type="number" value={field.value || ""} readOnly className="bg-muted" /></FormControl><p className="text-xs text-muted-foreground">Se calcula automáticamente</p><FormMessage /></FormItem>
                )}/>
                
                <FormField control={form.control} name="bedrooms" render={({ field }) => (
                  <FormItem><FormLabel>Recámaras</FormLabel><FormControl><Input type="number" value={field.value || ""} onChange={field.onChange} /></FormControl><FormMessage /></FormItem>
                )}/>
                <FormField control={form.control} name="bathrooms" render={({ field }) => (
                  <FormItem><FormLabel>Baños</FormLabel><FormControl><Input type="number" value={field.value || ""} onChange={field.onChange} step="0.5"/></FormControl><FormMessage /></FormItem>
                )}/>
                <FormField control={form.control} name="parkingSpaces" render={({ field }) => (
                  <FormItem><FormLabel>Estacionamientos</FormLabel><FormControl><Input type="number" value={field.value || ""} onChange={field.onChange} /></FormControl><FormMessage /></FormItem>
                )}/>
                
                <FormField control={form.control} name="areaSqm" render={({ field }) => (
                  <FormItem><FormLabel>Construcción (m²)</FormLabel><FormControl><Input type="number" value={field.value || ""} onChange={field.onChange} /></FormControl><FormMessage /></FormItem>
                )}/>
                <FormField control={form.control} name="lotSizeSqm" render={({ field }) => (
                  <FormItem><FormLabel>Terreno (m²)</FormLabel><FormControl><Input type="number" value={field.value || ""} onChange={field.onChange} /></FormControl><FormMessage /></FormItem>
                )}/>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 space-y-6">
              <div className="border-b pb-4">
                <h2 className="text-xl font-bold">Imágenes</h2>
                <p className="text-sm text-muted-foreground">Sube las fotos de la propiedad.</p>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {form.watch("images").map((img, i) => (
                  <div key={i} className="relative aspect-square rounded-md overflow-hidden border group">
                    <img src={`/api/storage${img}`} className="w-full h-full object-cover" alt="" />
                    <button 
                      type="button" 
                      className="absolute top-1 right-1 bg-black/50 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-destructive"
                      onClick={() => removeImage(i)}
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
                
                <label className="aspect-square rounded-md border-2 border-dashed flex flex-col items-center justify-center cursor-pointer hover:bg-muted transition-colors text-muted-foreground">
                  {uploadingImage ? (
                    <div className="flex flex-col items-center gap-1">
                      <Loader2 className="h-6 w-6 animate-spin" />
                      {uploadProgress && <span className="text-xs">{uploadProgress}</span>}
                    </div>
                  ) : (
                    <>
                      <Upload className="h-6 w-6 mb-2" />
                      <span className="text-xs font-medium text-center px-2">Subir Imágenes</span>
                    </>
                  )}
                  <input type="file" accept="image/*" multiple className="hidden" onChange={handleFileUpload} disabled={uploadingImage} />
                </label>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 space-y-6">
              <div className="border-b pb-4">
                <h2 className="text-xl font-bold">Amenidades adicionales</h2>
              </div>
              
              <div className="flex gap-2">
                <Input 
                  placeholder="Ej: Vigilancia 24/7, Alberca, etc." 
                  value={featureInput}
                  onChange={(e) => setFeatureInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addFeature())}
                />
                <Button type="button" onClick={addFeature} variant="secondary">Agregar</Button>
              </div>

              <div className="flex flex-wrap gap-2">
                {form.watch("features").map((feature, i) => (
                  <div key={i} className="flex items-center gap-1 bg-muted px-3 py-1 rounded-full text-sm">
                    {feature}
                    <button type="button" onClick={() => removeFeature(i)} className="text-muted-foreground hover:text-foreground">
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end gap-4 sticky bottom-4 bg-background/80 backdrop-blur-sm p-4 rounded-xl border shadow-lg">
            <Button type="button" variant="outline" onClick={() => setLocation(returnTo)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isSaving} className="px-8 font-bold text-base">
              {isSaving ? "Guardando..." : (isEditing ? "Guardar Cambios" : "Crear Propiedad")}
            </Button>
          </div>

        </form>
      </Form>
    </AdminLayout>
  );
}
