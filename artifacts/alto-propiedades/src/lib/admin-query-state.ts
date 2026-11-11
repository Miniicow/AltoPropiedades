import type { QueryClient } from "@tanstack/react-query";
import { getAdminMeQueryKey, type AdminLoginResponse } from "@workspace/api-client-react";

export function isUnauthorizedError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "status" in error &&
    (error as { status?: unknown }).status === 401
  );
}

export function getAdminQueryErrorView(error: unknown) {
  if (isUnauthorizedError(error)) {
    return {
      kind: "session-expired" as const,
      title: "Tu sesión expiró",
      description: "Inicia sesión de nuevo para continuar en el panel administrativo.",
      actionLabel: "Iniciar sesión",
    };
  }

  return {
    kind: "retryable" as const,
    title: "No se pudo cargar la información",
    description: "Ocurrió un problema al consultar el servidor. Inténtalo de nuevo.",
    actionLabel: "Reintentar",
  };
}

export type AdminPropertyListState = "loading" | "error" | "empty" | "results" | "unresolved";

export function getAdminPropertyListState({
  isLoading,
  isError,
  properties,
}: {
  isLoading: boolean;
  isError: boolean;
  properties: readonly unknown[] | undefined;
}): AdminPropertyListState {
  if (isLoading) return "loading";
  if (isError) return "error";
  if (!properties) return "unresolved";
  return properties.length === 0 ? "empty" : "results";
}

export function cacheAdminSession(
  queryClient: Pick<QueryClient, "setQueryData">,
  session: AdminLoginResponse,
): void {
  queryClient.setQueryData(getAdminMeQueryKey(), session);
}
