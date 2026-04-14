import { Link } from "wouter";
import { Building2, Mail, MapPin, Phone } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="container mx-auto px-4 md:px-6 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Building2 className="h-6 w-6 text-secondary" />
              <span className="text-xl font-serif font-bold text-white">Alto Propiedades</span>
            </div>
            <p className="text-primary-foreground/80 max-w-xs">
              Especialistas en remates bancarios y oportunidades de inversión inmobiliaria en todo México.
            </p>
          </div>
          
          <div>
            <h3 className="text-lg font-bold mb-4 text-white">Enlaces Rápidos</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/" className="text-primary-foreground/80 hover:text-white transition-colors">
                  Inicio
                </Link>
              </li>
              <li>
                <Link href="/propiedades" className="text-primary-foreground/80 hover:text-white transition-colors">
                  Catálogo de Propiedades
                </Link>
              </li>
              <li>
                <Link href="/admin" className="text-primary-foreground/80 hover:text-white transition-colors">
                  Acceso Asesores
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-bold mb-4 text-white">Contacto</h3>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-secondary shrink-0 mt-0.5" />
                <span className="text-primary-foreground/80">
                  Paseo de la Reforma 250, Juárez, Cuauhtémoc, 06600 Ciudad de México, CDMX
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-secondary shrink-0" />
                <span className="text-primary-foreground/80">+52 (55) 1234-5678</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-secondary shrink-0" />
                <span className="text-primary-foreground/80">contacto@altopropiedades.mx</span>
              </li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-primary-foreground/10 mt-12 pt-8 text-center text-primary-foreground/60 text-sm">
          <p>&copy; {new Date().getFullYear()} Alto Propiedades. Todos los derechos reservados.</p>
        </div>
      </div>
    </footer>
  );
}
