import { ReactNode, useEffect, useRef } from "react";
import { Link, useLocation } from "wouter";
import { useAdminMe, useAdminLogout, getAdminMeQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Building2, Home, Users, LogOut, LayoutDashboard } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";

export function AdminLayout({ children }: { children: ReactNode }) {
  const [location, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const hasRedirected = useRef(false);
  const { data: user, isLoading, isError } = useAdminMe({
    query: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  });

  const logout = useAdminLogout({
    mutation: {
      onSuccess: () => {
        queryClient.removeQueries({ queryKey: getAdminMeQueryKey() });
        toast({ title: "Sesión cerrada correctamente" });
        window.location.href = import.meta.env.BASE_URL.replace(/\/$/, "") + "/admin";
      },
    },
  });

  useEffect(() => {
    if (!isLoading && (isError || !user) && !hasRedirected.current) {
      hasRedirected.current = true;
      setLocation("/admin");
    }
  }, [user, isLoading, isError, setLocation]);

  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-gray-50">
        <Skeleton className="h-32 w-32 rounded-full" />
      </div>
    );
  }

  if (!user) {
    return null; // Will redirect via useEffect
  }

  const navigation = [
    { name: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
    { name: "Propiedades", href: "/admin/propiedades", icon: Home },
    { name: "Leads", href: "/admin/leads", icon: Users },
  ];

  return (
    <div className="flex min-h-[100dvh] bg-gray-50/50">
      {/* Sidebar */}
      <aside className="hidden w-64 flex-col border-r bg-card md:flex">
        <div className="flex h-16 items-center gap-2 border-b px-6">
          <Building2 className="h-6 w-6 text-secondary" />
          <span className="font-serif font-bold text-primary">Alto Admin</span>
        </div>
        <div className="flex-1 overflow-auto py-4">
          <nav className="grid items-start px-4 text-sm font-medium">
            {navigation.map((item) => {
              const isActive = location === item.href || location.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary ${
                    isActive ? "bg-primary/10 text-primary" : "text-muted-foreground"
                  }`}
                >
                  <item.icon className="h-4 w-4" />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>
        <div className="mt-auto border-t p-4">
          <div className="flex items-center gap-3 rounded-lg px-3 py-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
              {user.username.charAt(0).toUpperCase()}
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-medium">{user.username}</span>
              <span className="text-xs text-muted-foreground">Administrador</span>
            </div>
          </div>
          <Button
            variant="ghost"
            className="w-full justify-start gap-2 mt-2 text-destructive hover:text-destructive hover:bg-destructive/10"
            onClick={() => logout.mutate()}
            disabled={logout.isPending}
          >
            <LogOut className="h-4 w-4" />
            Cerrar Sesión
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Mobile Header */}
        <header className="flex h-14 items-center gap-4 border-b bg-card px-4 md:hidden">
          <Building2 className="h-6 w-6 text-secondary" />
          <span className="font-serif font-bold text-primary">Alto Admin</span>
          <div className="ml-auto">
             <Button
              variant="ghost"
              size="icon"
              className="text-destructive"
              onClick={() => logout.mutate()}
            >
              <LogOut className="h-5 w-5" />
            </Button>
          </div>
        </header>
        
        {/* Mobile Nav - simplified for space, ideally would use a Sheet */}
        <div className="md:hidden border-b bg-card px-4 py-2 flex gap-4 overflow-x-auto">
           {navigation.map((item) => (
             <Link
               key={item.name}
               href={item.href}
               className={`whitespace-nowrap text-sm font-medium ${
                 location === item.href || location.startsWith(`${item.href}/`) ? "text-primary" : "text-muted-foreground"
               }`}
             >
               {item.name}
             </Link>
           ))}
        </div>

        <div className="flex-1 p-4 md:p-8 overflow-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
