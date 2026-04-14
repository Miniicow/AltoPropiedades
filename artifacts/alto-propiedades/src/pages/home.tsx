import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Building, ShieldCheck, TrendingUp, HandCoins } from "lucide-react";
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
      {/* Hero Section */}
      <section className="relative bg-primary text-primary-foreground overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-primary/80 mix-blend-multiply z-10" />
          <img 
            src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=2000&q=80" 
            alt="Modern home" 
            className="w-full h-full object-cover object-center opacity-40"
          />
        </div>
        
        <div className="container mx-auto px-4 md:px-6 py-24 md:py-32 relative z-20">
          <div className="max-w-3xl space-y-6">
            <h1 className="text-4xl md:text-6xl font-serif font-bold leading-tight">
              Adquiere propiedades con hasta <span className="text-secondary">60% de descuento</span>
            </h1>
            <p className="text-lg md:text-xl text-primary-foreground/90 max-w-2xl">
              Somos especialistas en remates bancarios y oportunidades de inversión inmobiliaria. 
              Seguridad jurídica y asesoría integral garantizada.
            </p>
            
            <div className="bg-background/10 backdrop-blur-md p-4 rounded-xl max-w-2xl mt-8 border border-white/20">
              <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  <Input 
                    type="text" 
                    placeholder="Buscar por estado, ciudad o colonia..." 
                    className="pl-10 h-12 bg-background text-foreground border-transparent focus-visible:ring-secondary"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <Button type="submit" size="lg" className="h-12 bg-secondary text-secondary-foreground hover:bg-secondary/90 px-8 text-base font-semibold">
                  Buscar
                </Button>
              </form>
            </div>
            
            {!isLoadingSummary && summary && (
              <div className="flex flex-wrap gap-6 mt-8 pt-8 border-t border-white/20">
                <div className="flex flex-col">
                  <span className="text-3xl font-bold">{summary.totalProperties}+</span>
                  <span className="text-sm text-primary-foreground/80 uppercase tracking-wider">Propiedades</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-3xl font-bold">{summary.byState.length}</span>
                  <span className="text-sm text-primary-foreground/80 uppercase tracking-wider">Estados</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-3xl font-bold text-secondary">100%</span>
                  <span className="text-sm text-primary-foreground/80 uppercase tracking-wider">Garantía Legal</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Featured Properties */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4 md:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
            <div>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-primary mb-4">Oportunidades Destacadas</h2>
              <p className="text-muted-foreground max-w-2xl">
                Seleccionamos cuidadosamente las propiedades con mayor margen de rentabilidad y certidumbre jurídica para tu inversión.
              </p>
            </div>
            <Link href="/propiedades">
              <Button variant="outline" className="shrink-0 border-primary text-primary hover:bg-primary/5">
                Ver todo el catálogo
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {isLoadingFeatured ? (
              Array(4).fill(0).map((_, i) => (
                <div key={i} className="flex flex-col gap-2">
                  <Skeleton className="h-[250px] w-full rounded-xl" />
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
              <div className="col-span-full text-center py-12 text-muted-foreground">
                No hay propiedades destacadas disponibles en este momento.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Value Proposition */}
      <section className="py-20">
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-primary mb-4">¿Por qué invertir con nosotros?</h2>
            <p className="text-muted-foreground text-lg">
              Los remates bancarios representan una excelente oportunidad para incrementar tu patrimonio, siempre y cuando cuentes con la asesoría correcta.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="flex flex-col items-center text-center p-6 rounded-2xl bg-card border hover:shadow-md transition-shadow">
              <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mb-6 text-primary">
                <ShieldCheck className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-bold mb-3">Certidumbre Legal</h3>
              <p className="text-muted-foreground">
                Revisión exhaustiva del expediente jurídico antes de ofrecer cualquier propiedad a nuestros inversionistas.
              </p>
            </div>
            
            <div className="flex flex-col items-center text-center p-6 rounded-2xl bg-card border hover:shadow-md transition-shadow">
              <div className="h-16 w-16 rounded-full bg-secondary/10 flex items-center justify-center mb-6 text-secondary">
                <TrendingUp className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-bold mb-3">Alta Rentabilidad</h3>
              <p className="text-muted-foreground">
                Adquiere inmuebles muy por debajo de su valor comercial, asegurando una ganancia patrimonial sustancial.
              </p>
            </div>

            <div className="flex flex-col items-center text-center p-6 rounded-2xl bg-card border hover:shadow-md transition-shadow">
              <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mb-6 text-primary">
                <Building className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-bold mb-3">Cartera Exclusiva</h3>
              <p className="text-muted-foreground">
                Acceso directo a inventarios de los principales bancos y administradoras de cartera en México.
              </p>
            </div>

            <div className="flex flex-col items-center text-center p-6 rounded-2xl bg-card border hover:shadow-md transition-shadow">
              <div className="h-16 w-16 rounded-full bg-secondary/10 flex items-center justify-center mb-6 text-secondary">
                <HandCoins className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-bold mb-3">Acompañamiento</h3>
              <p className="text-muted-foreground">
                Te asesoramos durante todo el proceso, desde la selección hasta la entrega física y escrituración.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-primary text-primary-foreground relative overflow-hidden">
        <div className="absolute inset-0 z-0 opacity-10">
           <svg className="h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
             <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
               <path d="M 10 0 L 0 0 0 10" fill="none" stroke="currentColor" strokeWidth="0.5"/>
             </pattern>
             <rect width="100" height="100" fill="url(#grid)"/>
           </svg>
        </div>
        <div className="container mx-auto px-4 md:px-6 relative z-10 text-center max-w-3xl">
          <h2 className="text-3xl md:text-5xl font-serif font-bold mb-6">¿Listo para hacer crecer tu dinero?</h2>
          <p className="text-lg md:text-xl text-primary-foreground/80 mb-10">
            Explora nuestro catálogo completo de oportunidades o contacta a un asesor especializado para una consulta personalizada.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/propiedades">
              <Button size="lg" className="w-full sm:w-auto bg-secondary text-secondary-foreground hover:bg-secondary/90 h-14 px-8 text-base">
                Ver Catálogo de Propiedades
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
}
