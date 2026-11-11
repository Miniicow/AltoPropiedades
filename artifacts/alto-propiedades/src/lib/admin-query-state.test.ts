import assert from "node:assert/strict";
import { test } from "node:test";
import { QueryClient } from "@tanstack/react-query";
import { getAdminMeQueryKey } from "@workspace/api-client-react";
import {
  cacheAdminSession,
  getAdminPropertyListState,
  getAdminQueryErrorView,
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

test("successful login updates the cached admin session", () => {
  const queryClient = new QueryClient();
  const session = { username: "admin" };

  cacheAdminSession(queryClient, session);

  assert.deepEqual(queryClient.getQueryData(getAdminMeQueryKey()), session);
  queryClient.clear();
});
