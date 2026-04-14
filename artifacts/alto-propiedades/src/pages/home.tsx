import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Building, ShieldCheck, TrendingUp, HandCoins, ArrowRight } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useGetFeaturedProperties, useGetPropertiesSummary } from "@workspace/api-client-react";
import { PropertyCard } from "@/components/PropertyCard";
import { Skeleton } from "@/components/ui/skeleton";
import { useState } from "react";

export default function Home() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const { data: featured, isLoading: isLoadingFeatured } = useGetFeaturedProperties();
  const { data: summary, isLoading: isLoadingSummary } = useGetPropertiesSummary();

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
      <section className="relative bg-primary text-primary-foreground overflow-hidden min-h-[85vh] flex items-center">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary/95 to-primary/80 z-10" />
          <img 
            src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=2000&q=80" 
            alt="Modern home" 
            className="w-full h-full object-cover object-center opacity-20"
          />
        </div>
        
        <div className="container mx-auto px-4 md:px-6 py-24 md:py-32 relative z-20">
          <div className="max-w-3xl space-y-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-secondary/30 bg-secondary/10 text-secondary text-sm font-medium tracking-wide">
              Remates Bancarios en México
            </div>
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-serif font-bold leading-[1.1] tracking-tight">
              Adquiere propiedades con hasta <span className="text-secondary">60% de descuento</span>
            </h1>
            <p className="text-lg md:text-xl text-primary-foreground/70 max-w-2xl font-light leading-relaxed">
              Somos especialistas en remates bancarios y oportunidades de inversión inmobiliaria. 
              Seguridad jurídica y asesoría integral garantizada.
            </p>
            
            <div className="bg-white/5 backdrop-blur-xl p-3 rounded-2xl max-w-2xl border border-white/10">
              <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  <Input 
                    type="text" 
                    placeholder="Buscar por estado, ciudad o colonia..." 
                    className="pl-12 h-14 bg-white text-foreground border-transparent rounded-xl text-base focus-visible:ring-secondary"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <Button type="submit" size="lg" className="h-14 bg-secondary text-secondary-foreground hover:bg-secondary/90 px-8 text-base font-semibold rounded-xl">
                  Buscar
                </Button>
              </form>
            </div>
            
            {!isLoadingSummary && summary && (
              <div className="flex flex-wrap gap-12 mt-12 pt-10 border-t border-white/10">
                <div className="flex flex-col">
                  <span className="text-4xl font-serif font-bold">{summary.totalProperties}+</span>
                  <span className="text-xs text-primary-foreground/50 uppercase tracking-[0.2em] mt-1">Propiedades</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-4xl font-serif font-bold">{summary.byState.length}</span>
                  <span className="text-xs text-primary-foreground/50 uppercase tracking-[0.2em] mt-1">Estados</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-4xl font-serif font-bold text-secondary">100%</span>
                  <span className="text-xs text-primary-foreground/50 uppercase tracking-[0.2em] mt-1">Garantía Legal</span>
                </div>
              </div>
            )}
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

      <section className="py-24 bg-accent">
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
