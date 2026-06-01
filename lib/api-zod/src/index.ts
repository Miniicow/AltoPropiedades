export * from "./generated/api";
export * from "./generated/types";

// `generated/api` (zod schemas) and `generated/types` (TS interfaces) both
// export these names. Explicitly re-export the zod schemas from `generated/api`
// to resolve the wildcard ambiguity (TS2308); consumers use them as zod values.
export {
  AdminLoginBody,
  AdminLoginResponse,
  CreateLeadBody,
} from "./generated/api";
