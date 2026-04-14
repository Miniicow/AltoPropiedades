import { Link } from "wouter";
import { Building2, Mail, MapPin, Phone } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="container mx-auto px-4 md:px-6 py-16 md:py-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-16">
          <div>
            <div className="flex items-center gap-2.5 mb-5">
              <Building2 className="h-6 w-6 text-secondary" />
              <span className="text-xl font-serif font-bold text-white tracking-tight">Alto Propiedades</span>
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
              <li>
                <Link href="/admin" className="text-primary-foreground/70 hover:text-white transition-colors font-light">
                  Acceso Asesores
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-primary-foreground/40 mb-6">Contacto</h3>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-secondary shrink-0 mt-0.5" />
                <span className="text-primary-foreground/70 font-light text-sm">
                  Paseo de la Reforma 250, Juárez, Cuauhtémoc, 06600 Ciudad de México, CDMX
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-secondary shrink-0" />
                <span className="text-primary-foreground/70 font-light text-sm">+52 (55) 1234-5678</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-secondary shrink-0" />
                <span className="text-primary-foreground/70 font-light text-sm">contacto@altopropiedades.mx</span>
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
