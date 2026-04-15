import { Link } from "wouter";

export function Footer() {
  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="container mx-auto px-4 md:px-6 py-16 md:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-16">
          <div>
            <div className="mb-5">
              <img src="/logo.png" alt="Alto Propiedades" className="h-8 brightness-0 invert" />
            </div>
            <p className="text-primary-foreground/60 max-w-xs font-light leading-relaxed">
              Especialistas en remates bancarios y oportunidades de inversión inmobiliaria en todo México.
            </p>
          </div>
          
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-primary-foreground/40 mb-6">Enlaces</h3>
            <ul className="space-y-3">
              <li>
                <Link href="/" className="text-primary-foreground/70 hover:text-white transition-colors font-light">
                  Inicio
                </Link>
              </li>
              <li>
                <Link href="/propiedades" className="text-primary-foreground/70 hover:text-white transition-colors font-light">
                  Catálogo de Propiedades
                </Link>
              </li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-primary-foreground/10 mt-14 pt-8 text-center text-primary-foreground/40 text-xs tracking-wide">
          <p>&copy; {new Date().getFullYear()} Alto Propiedades. Todos los derechos reservados.</p>
        </div>
      </div>
    </footer>
  );
}
