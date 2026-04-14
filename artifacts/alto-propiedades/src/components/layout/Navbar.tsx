import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Building2, Menu, Phone } from "lucide-react";
import { useState } from "react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

export function Navbar() {
  const [location] = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const navigation = [
    { name: "Inicio", href: "/" },
    { name: "Propiedades", href: "/propiedades" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full bg-background/80 backdrop-blur-xl border-b border-border/40">
      <div className="container mx-auto px-4 md:px-6 flex h-18 items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <Building2 className="h-6 w-6 text-secondary" />
          <span className="text-xl font-serif font-bold text-primary tracking-tight">Alto Propiedades</span>
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`text-sm font-medium transition-colors hover:text-primary ${
                location === item.href ? "text-primary" : "text-muted-foreground"
              }`}
            >
              {item.name}
            </Link>
          ))}
          <a href="tel:+525512345678">
            <Button variant="default" className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2 rounded-full px-6 h-10">
              <Phone className="h-4 w-4" />
              Contáctanos
            </Button>
          </a>
        </nav>

        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetTrigger asChild className="md:hidden">
            <Button variant="ghost" size="icon">
              <Menu className="h-6 w-6" />
              <span className="sr-only">Toggle menu</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="right">
            <div className="flex flex-col gap-4 mt-8">
              {navigation.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className={`text-lg font-medium ${
                    location === item.href ? "text-primary" : "text-muted-foreground"
                  }`}
                >
                  {item.name}
                </Link>
              ))}
              <div className="mt-4">
                <a href="tel:+525512345678" onClick={() => setIsOpen(false)}>
                  <Button className="w-full gap-2 rounded-full">
                    <Phone className="h-4 w-4" />
                    Contáctanos
                  </Button>
                </a>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
