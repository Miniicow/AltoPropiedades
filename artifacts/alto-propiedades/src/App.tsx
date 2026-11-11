import { Switch, Route, Router as WouterRouter } from "wouter";
import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import Home from "@/pages/home";
import Propiedades from "@/pages/propiedades";
import PropertyDetail from "@/pages/propiedades/detail";
import AdminLogin from "@/pages/admin/login";
import AdminDashboard from "@/pages/admin/dashboard";
import AdminPropiedades from "@/pages/admin/propiedades";
import AdminPropiedadesForm from "@/pages/admin/propiedades/form";
import AdminPropiedadFicha from "@/pages/admin/propiedades/ficha";
import AdminLeads from "@/pages/admin/leads";
import {
  clearAdminQueryCacheOnUnauthorized,
  clearAdminQueryCacheOnUnauthorizedMutation,
} from "@/lib/admin-query-state";

const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error, query) => {
      clearAdminQueryCacheOnUnauthorized(queryClient, error, query.queryKey);
    },
  }),
  mutationCache: new MutationCache({
    onError: (error, _variables, _context, mutation) => {
      clearAdminQueryCacheOnUnauthorizedMutation(
        queryClient,
        error,
        mutation.options.mutationKey,
      );
    },
  }),
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/propiedades" component={Propiedades} />
      <Route path="/propiedades/:id" component={PropertyDetail} />
      
      <Route path="/admin" component={AdminLogin} />
      <Route path="/admin/dashboard" component={AdminDashboard} />
      <Route path="/admin/propiedades" component={AdminPropiedades} />
      <Route path="/admin/propiedades/nueva" component={AdminPropiedadesForm} />
      <Route path="/admin/propiedades/:id/editar" component={AdminPropiedadesForm} />
      <Route path="/admin/propiedades/:id/ficha" component={AdminPropiedadFicha} />
      <Route path="/admin/leads" component={AdminLeads} />

      <Route component={NotFound} />
    </Switch>
  );
}

function MainApp() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default MainApp;
