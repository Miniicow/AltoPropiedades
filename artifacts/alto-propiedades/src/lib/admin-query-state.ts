import type { QueryClient } from "@tanstack/react-query";
import { getAdminMeQueryKey, type AdminLoginResponse } from "@workspace/api-client-react";

export function isAdminQueryKey(queryKey: readonly unknown[]): boolean {
  return typeof queryKey[0] === "string" && queryKey[0].startsWith("/api/admin/");
}

export function clearAdminQueryCache(queryClient: QueryClient): void {
  queryClient.removeQueries({ predicate: (query) => isAdminQueryKey(query.queryKey) });
}

export function clearAdminQueryCacheOnUnauthorized(
  queryClient: QueryClient,
  error: unknown,
  queryKey: readonly unknown[],
): boolean {
  if (!isUnauthorizedError(error) || !isAdminQueryKey(queryKey)) return false;
  clearAdminQueryCache(queryClient);
  return true;
}

export function clearAdminQueryCacheOnUnauthorizedMutation(
  queryClient: QueryClient,
  error: unknown,
  mutationKey: readonly unknown[] | undefined,
): boolean {
  const mutationName = mutationKey?.[0];
  if (
    !isUnauthorizedError(error) ||
    typeof mutationName !== "string" ||
    !mutationName.startsWith("admin")
  ) {
    return false;
  }
  clearAdminQueryCache(queryClient);
  return true;
}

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

export function getValidAdminPropertyPage(page: number, totalPages: number): number {
  return Math.min(Math.max(page, 1), Math.max(totalPages, 1));
}

export function cacheAdminSession(
  queryClient: QueryClient,
  session: AdminLoginResponse,
): void {
  clearAdminQueryCache(queryClient);
  queryClient.setQueryData(getAdminMeQueryKey(), session);
}
