import assert from "node:assert/strict";
import { test } from "node:test";
import { QueryClient } from "@tanstack/react-query";
import { getAdminMeQueryKey } from "@workspace/api-client-react";
import {
  cacheAdminSession,
  clearAdminQueryCache,
  clearAdminQueryCacheOnUnauthorized,
  clearAdminQueryCacheOnUnauthorizedMutation,
  getAdminPropertyListState,
  getAdminQueryErrorView,
  getValidAdminPropertyPage,
} from "./admin-query-state";

test("401 errors ask the administrator to sign in again", () => {
  const view = getAdminQueryErrorView({ status: 401 });

  assert.equal(view.kind, "session-expired");
  assert.equal(view.actionLabel, "Iniciar sesión");
});

test("non-session errors offer a retry", () => {
  const view = getAdminQueryErrorView({ status: 503 });

  assert.equal(view.kind, "retryable");
  assert.equal(view.actionLabel, "Reintentar");
});

test("a successful empty property response is distinct from loading and errors", () => {
  assert.equal(
    getAdminPropertyListState({ isLoading: false, isError: false, properties: [] }),
    "empty",
  );
  assert.equal(
    getAdminPropertyListState({ isLoading: true, isError: false, properties: undefined }),
    "loading",
  );
  assert.equal(
    getAdminPropertyListState({ isLoading: false, isError: true, properties: undefined }),
    "error",
  );
});

test("property pagination clamps pages that are outside the current result range", () => {
  assert.equal(getValidAdminPropertyPage(3, 2), 2);
  assert.equal(getValidAdminPropertyPage(2, 0), 1);
  assert.equal(getValidAdminPropertyPage(1, 3), 1);
});

test("successful login updates the cached admin session", () => {
  const queryClient = new QueryClient();
  const session = { username: "admin" };

  cacheAdminSession(queryClient, session);

  assert.deepEqual(queryClient.getQueryData(getAdminMeQueryKey()), session);
  queryClient.clear();
});

test("logout and unauthorized admin responses remove every private query", async () => {
  const queryClient = new QueryClient();
  const adminPropertiesKey = ["/api/admin/properties", { page: 1 }];
  const adminLeadsKey = ["/api/admin/leads", { page: 1 }];
  const publicPropertiesKey = ["/api/properties"];

  queryClient.setQueryData(getAdminMeQueryKey(), { username: "old-admin" });
  queryClient.setQueryData(adminPropertiesKey, { properties: ["private-old"] });
  queryClient.setQueryData(adminLeadsKey, { leads: ["private-old"] });
  queryClient.setQueryData(publicPropertiesKey, { properties: ["public"] });

  assert.equal(
    clearAdminQueryCacheOnUnauthorized(queryClient, { status: 401 }, adminLeadsKey),
    true,
  );
  assert.equal(queryClient.getQueryData(getAdminMeQueryKey()), undefined);
  assert.equal(queryClient.getQueryData(adminPropertiesKey), undefined);
  assert.equal(queryClient.getQueryData(adminLeadsKey), undefined);
  assert.deepEqual(queryClient.getQueryData(publicPropertiesKey), { properties: ["public"] });

  queryClient.setQueryData(getAdminMeQueryKey(), { username: "old-admin" });
  queryClient.setQueryData(adminPropertiesKey, { properties: ["private-old"] });
  clearAdminQueryCache(queryClient);
  assert.equal(queryClient.getQueryData(adminPropertiesKey), undefined);
  queryClient.clear();
});

test("a new login clears old private results and the next view fetches fresh data", async () => {
  const queryClient = new QueryClient();
  const propertiesKey = ["/api/admin/properties", { page: 1 }];
  queryClient.setQueryData(propertiesKey, { properties: ["previous-session"] });

  cacheAdminSession(queryClient, { username: "new-admin" });
  assert.equal(queryClient.getQueryData(propertiesKey), undefined);

  const freshResult = await queryClient.fetchQuery({
    queryKey: propertiesKey,
    queryFn: async () => ({ properties: ["current-session"] }),
  });
  assert.deepEqual(freshResult, { properties: ["current-session"] });
  queryClient.clear();
});

test("an unauthorized admin mutation clears private query data", () => {
  const queryClient = new QueryClient();
  const propertiesKey = ["/api/admin/properties"];
  queryClient.setQueryData(propertiesKey, { properties: ["private"] });

  assert.equal(
    clearAdminQueryCacheOnUnauthorizedMutation(queryClient, { status: 401 }, ["adminUpdateProperty"]),
    true,
  );
  assert.equal(queryClient.getQueryData(propertiesKey), undefined);
  assert.equal(
    clearAdminQueryCacheOnUnauthorizedMutation(queryClient, { status: 403 }, ["adminUpdateProperty"]),
    false,
  );
  queryClient.clear();
});
