import { useQueryClient } from "@tanstack/react-query";
import { getAdminMeQueryKey } from "@workspace/api-client-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { LogIn, RefreshCw } from "lucide-react";
import { getAdminQueryErrorView } from "@/lib/admin-query-state";

interface AdminQueryErrorProps {
  error: unknown;
  onRetry: () => void;
  isRetrying?: boolean;
}

export function AdminQueryError({ error, onRetry, isRetrying = false }: AdminQueryErrorProps) {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const errorView = getAdminQueryErrorView(error);

  const goToLogin = () => {
    queryClient.removeQueries({ queryKey: getAdminMeQueryKey() });
    setLocation("/admin");
  };

  return (
    <Alert variant="destructive" data-testid="status-admin-load-error">
      <AlertTitle>
        {errorView.title}
      </AlertTitle>
      <AlertDescription className="mt-2 flex flex-col items-start gap-3">
        <span>{errorView.description}</span>
        {errorView.kind === "session-expired" ? (
          <Button onClick={goToLogin} data-testid="button-admin-login-again">
            <LogIn />
            {errorView.actionLabel}
          </Button>
        ) : (
          <Button
            variant="outline"
            onClick={onRetry}
            disabled={isRetrying}
            data-testid="button-admin-retry"
          >
            <RefreshCw className={isRetrying ? "animate-spin" : undefined} />
            {isRetrying ? "Reintentando..." : errorView.actionLabel}
          </Button>
        )}
      </AlertDescription>
    </Alert>
  );
}
