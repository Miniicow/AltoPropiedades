import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Building, ShieldCheck, TrendingUp, HandCoins, ArrowRight } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useGetFeaturedProperties } from "@workspace/api-client-react";
import { PropertyCard } from "@/components/PropertyCard";
import { Skeleton } from "@/components/ui/skeleton";
import { useState } from "react";

export default function Home() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const { data: featured, isLoading: isLoadingFeatured } = useGetFeaturedProperties();


  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setLocation(`/propiedades?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      setLocation("/propiedades");
    }
  };

  return (
    <Layout>
      <section className="relative bg-primary text-primary-foreground overflow-hidden min-h-[90vh] flex items-center">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=2000&q=80" 
            alt="Modern home" 
            className="w-full h-full object-cover object-center opacity-10"
          />
        </div>
        
        <div className="container mx-auto px-4 md:px-6 relative z-20">
          <div className="max-w-2xl space-y-10">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-semibold leading-[1.15] tracking-tight">
              Propiedades hasta <span className="text-secondary">60% menos</span> de su valor comercial
            </h1>
            <p className="text-base md:text-lg text-primary-foreground/50 max-w-lg font-light leading-relaxed">
              Remates bancarios con seguridad jurídica y asesoría integral.
            </p>
            
            <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3 max-w-lg">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
                <Input 
                  type="text" 
                  placeholder="Buscar por ciudad o estado..." 
                  className="pl-11 h-12 bg-white text-foreground border-transparent rounded-full text-sm focus-visible:ring-secondary"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <Button type="submit" size="lg" className="h-12 bg-secondary text-secondary-foreground hover:bg-secondary/90 px-6 text-sm font-semibold rounded-full">
                Buscar
              </Button>
            </form>
          </div>
        </div>
      </section>

      <section className="py-24 bg-background">
        <div className="container mx-auto px-4 md:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-14 gap-4">
            <div>
              <span className="text-xs uppercase tracking-[0.25em] text-secondary font-semibold">Selección curada</span>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-3">Oportunidades Destacadas</h2>
              <p className="text-muted-foreground max-w-xl mt-3 font-light">
                Propiedades seleccionadas con mayor margen de rentabilidad y certidumbre jurídica.
              </p>
            </div>
            <Link href="/propiedades">
              <Button variant="outline" className="shrink-0 border-foreground/20 text-foreground hover:bg-foreground/5 gap-2 rounded-full px-6">
                Ver todo el catálogo
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {isLoadingFeatured ? (
              Array(4).fill(0).map((_, i) => (
                <div key={i} className="flex flex-col gap-3">
                  <Skeleton className="h-[250px] w-full rounded-2xl" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-8 w-1/3 mt-2" />
                </div>
              ))
            ) : featured?.length ? (
              featured.slice(0, 4).map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))
            ) : (
              <div className="col-span-full text-center py-16 text-muted-foreground">
                No hay propiedades destacadas disponibles en este momento.
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="py-24 bg-muted/40">
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs uppercase tracking-[0.25em] text-secondary font-semibold">Nuestro diferencial</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-3">¿Por qué invertir con nosotros?</h2>
            <p className="text-muted-foreground mt-4 font-light leading-relaxed">
              Los remates bancarios representan una excelente oportunidad para incrementar tu patrimonio.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="flex flex-col items-center text-center p-8 rounded-2xl bg-card border border-border/50 hover:shadow-lg transition-all duration-300">
              <div className="h-14 w-14 rounded-2xl bg-primary/5 flex items-center justify-center mb-6 text-primary">
                <ShieldCheck className="h-7 w-7" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Certidumbre Legal</h3>
              <p className="text-muted-foreground text-sm font-light leading-relaxed">
                Revisión exhaustiva del expediente jurídico antes de ofrecer cualquier propiedad.
              </p>
            </div>
            
            <div className="flex flex-col items-center text-center p-8 rounded-2xl bg-card border border-border/50 hover:shadow-lg transition-all duration-300">
              <div className="h-14 w-14 rounded-2xl bg-secondary/10 flex items-center justify-center mb-6 text-secondary">
                <TrendingUp className="h-7 w-7" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Alta Rentabilidad</h3>
              <p className="text-muted-foreground text-sm font-light leading-relaxed">
                Inmuebles por debajo de su valor comercial con ganancia patrimonial sustancial.
              </p>
            </div>

            <div className="flex flex-col items-center text-center p-8 rounded-2xl bg-card border border-border/50 hover:shadow-lg transition-all duration-300">
              <div className="h-14 w-14 rounded-2xl bg-primary/5 flex items-center justify-center mb-6 text-primary">
                <Building className="h-7 w-7" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Cartera Exclusiva</h3>
              <p className="text-muted-foreground text-sm font-light leading-relaxed">
                Acceso directo a inventarios de los principales bancos en México.
              </p>
            </div>

            <div className="flex flex-col items-center text-center p-8 rounded-2xl bg-card border border-border/50 hover:shadow-lg transition-all duration-300">
              <div className="h-14 w-14 rounded-2xl bg-secondary/10 flex items-center justify-center mb-6 text-secondary">
                <HandCoins className="h-7 w-7" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Acompañamiento</h3>
              <p className="text-muted-foreground text-sm font-light leading-relaxed">
                Asesoría durante todo el proceso, desde la selección hasta la escrituración.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-28 bg-primary text-primary-foreground relative overflow-hidden">
        <div className="absolute inset-0 z-0 opacity-[0.03]">
           <svg className="h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
             <pattern id="grid" width="8" height="8" patternUnits="userSpaceOnUse">
               <path d="M 8 0 L 0 0 0 8" fill="none" stroke="currentColor" strokeWidth="0.3"/>
             </pattern>
             <rect width="100" height="100" fill="url(#grid)"/>
           </svg>
        </div>
        <div className="container mx-auto px-4 md:px-6 relative z-10 text-center max-w-2xl">
          <h2 className="text-3xl md:text-5xl font-serif font-bold mb-6 leading-tight">¿Listo para hacer crecer tu patrimonio?</h2>
          <p className="text-lg text-primary-foreground/60 mb-12 font-light leading-relaxed">
            Explora nuestro catálogo completo o contacta a un asesor especializado para una consulta personalizada.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/propiedades">
              <Button size="lg" className="w-full sm:w-auto bg-secondary text-secondary-foreground hover:bg-secondary/90 h-14 px-10 text-base rounded-full font-semibold">
                Ver Catálogo de Propiedades
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
}
