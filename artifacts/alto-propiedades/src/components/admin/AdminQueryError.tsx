import { useQueryClient } from "@tanstack/react-query";
import { getAdminMeQueryKey } from "@workspace/api-client-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { LogIn, RefreshCw } from "lucide-react";

function isUnauthorizedError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "status" in error &&
    (error as { status?: unknown }).status === 401
  );
}

interface AdminQueryErrorProps {
  error: unknown;
  onRetry: () => void;
  isRetrying?: boolean;
}

export function AdminQueryError({ error, onRetry, isRetrying = false }: AdminQueryErrorProps) {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const sessionExpired = isUnauthorizedError(error);

  const goToLogin = () => {
    queryClient.removeQueries({ queryKey: getAdminMeQueryKey() });
    setLocation("/admin");
  };

  return (
    <Alert variant="destructive" data-testid="status-admin-load-error">
      <AlertTitle>
        {sessionExpired ? "Tu sesión expiró" : "No se pudo cargar la información"}
      </AlertTitle>
      <AlertDescription className="mt-2 flex flex-col items-start gap-3">
        <span>
          {sessionExpired
            ? "Inicia sesión de nuevo para continuar en el panel administrativo."
            : "Ocurrió un problema al consultar el servidor. Inténtalo de nuevo."}
        </span>
        {sessionExpired ? (
          <Button onClick={goToLogin} data-testid="button-admin-login-again">
            <LogIn />
            Iniciar sesión
          </Button>
        ) : (
          <Button
            variant="outline"
            onClick={onRetry}
            disabled={isRetrying}
            data-testid="button-admin-retry"
          >
            <RefreshCw className={isRetrying ? "animate-spin" : undefined} />
            {isRetrying ? "Reintentando..." : "Reintentar"}
          </Button>
        )}
      </AlertDescription>
    </Alert>
  );
}
