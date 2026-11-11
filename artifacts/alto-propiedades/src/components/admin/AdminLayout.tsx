import { ReactNode, useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { useAdminMe, useAdminLogout, useAdminListLeads, getAdminListLeadsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Building2, Home, Users, LogOut, LayoutDashboard } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { AdminQueryError } from "@/components/admin/AdminQueryError";
import { clearAdminQueryCache } from "@/lib/admin-query-state";

const LAST_SEEN_LEAD_KEY = "alto_admin_last_seen_lead_id";

export function AdminLayout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: user, isLoading, isError, error, refetch, isFetching } = useAdminMe();

  const [lastSeenLeadId, setLastSeenLeadId] = useState<number>(0);
  const seenKey = user ? `${LAST_SEEN_LEAD_KEY}:${user.username}` : null;

  const {
    data: leadsData,
    isError: leadsIsError,
    error: leadsError,
    refetch: refetchLeads,
    isFetching: isFetchingLeads,
  } = useAdminListLeads(
    { page: 1, limit: 100 },
    {
      query: {
        queryKey: getAdminListLeadsQueryKey({ page: 1, limit: 100 }),
        enabled: !!user,
        refetchInterval: 30000,
        refetchOnWindowFocus: true,
      },
    },
  );

  const leads = leadsData?.leads ?? [];
  const newLeadsCount = leads.filter((l) => l.id > lastSeenLeadId).length;
  const onLeadsPage = location === "/admin/leads" || location.startsWith("/admin/leads/");

  useEffect(() => {
    if (!seenKey) return;
    const stored = window.localStorage.getItem(seenKey);
    const parsed = stored ? Number(stored) : 0;
    setLastSeenLeadId(Number.isFinite(parsed) ? parsed : 0);
  }, [seenKey]);

  useEffect(() => {
    if (!seenKey || !onLeadsPage || leads.length === 0) return;
    const maxId = Math.max(...leads.map((l) => l.id));
    if (maxId > lastSeenLeadId) {
      setLastSeenLeadId(maxId);
      window.localStorage.setItem(seenKey, String(maxId));
    }
  }, [seenKey, onLeadsPage, leads, lastSeenLeadId]);

  const logout = useAdminLogout({
    mutation: {
      onSuccess: () => {
        clearAdminQueryCache(queryClient);
        toast({ title: "Sesión cerrada correctamente" });
        window.location.href = import.meta.env.BASE_URL.replace(/\/$/, "") + "/admin";
      },
    },
  });

  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-gray-50">
        <Skeleton className="h-32 w-32 rounded-full" />
      </div>
    );
  }

  if (isError || !user) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-gray-50 p-4">
        <div className="w-full max-w-lg">
          <AdminQueryError
            error={error}
            onRetry={() => void refetch()}
            isRetrying={isFetching}
          />
        </div>
      </div>
    );
  }

  const navigation = [
    { name: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard, badge: 0, badgeError: false },
    { name: "Propiedades", href: "/admin/propiedades", icon: Home, badge: 0, badgeError: false },
    {
      name: "Leads",
      href: "/admin/leads",
      icon: Users,
      badge: newLeadsCount,
      badgeError: leadsIsError,
    },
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
                  {(item.badgeError || item.badge > 0) && (
                    <span
                      className={`ml-auto flex h-5 min-w-[1.25rem] items-center justify-center rounded-full px-1.5 text-xs font-bold text-white ${
                        item.badgeError ? "bg-destructive" : "bg-red-600"
                      }`}
                      aria-label={item.badgeError ? "Error al actualizar contactos" : `${item.badge} contactos nuevos`}
                      title={item.badgeError ? "No se pudo actualizar la bandeja de contactos" : undefined}
                    >
                      {item.badgeError ? "!" : item.badge > 99 ? "99+" : item.badge}
                    </span>
                  )}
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
               className={`relative whitespace-nowrap text-sm font-medium flex items-center gap-1.5 ${
                 location === item.href || location.startsWith(`${item.href}/`) ? "text-primary" : "text-muted-foreground"
               }`}
             >
               {item.name}
                {(item.badgeError || item.badge > 0) && (
                  <span
                    className={`flex h-4 min-w-[1rem] items-center justify-center rounded-full px-1 text-[10px] font-bold text-white ${
                      item.badgeError ? "bg-destructive" : "bg-red-600"
                    }`}
                    aria-label={item.badgeError ? "Error al actualizar contactos" : `${item.badge} contactos nuevos`}
                    title={item.badgeError ? "No se pudo actualizar la bandeja de contactos" : undefined}
                  >
                    {item.badgeError ? "!" : item.badge > 99 ? "99+" : item.badge}
                 </span>
               )}
             </Link>
           ))}
        </div>

        <div className="flex-1 p-4 md:p-8 overflow-auto">
          {leadsIsError && (
            <div className="mb-6">
              <AdminQueryError
                error={leadsError}
                onRetry={() => void refetchLeads()}
                isRetrying={isFetchingLeads}
              />
            </div>
          )}
          {children}
        </div>
      </main>
    </div>
  );
}
