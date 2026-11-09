import express, { type Express } from "express";
import cors from "cors";
import helmet from "helmet";
import pinoHttp from "pino-http";
import session from "express-session";
import cookieParser from "cookie-parser";
import connectPgSimple from "connect-pg-simple";
import router from "./routes";
import { logger } from "./lib/logger";
import { pool } from "@workspace/db";

const app: Express = express();
const PgSessionStore = connectPgSimple(session);
const sessionStore = new PgSessionStore({
  pool,
  tableName: "admin_sessions",
  createTableIfMissing: false,
});

app.set("trust proxy", 1);

// Security headers (CSP, X-Frame-Options, X-Content-Type-Options, HSTS, etc.).
// This is a JSON/asset API, so a strict default-src 'self' policy is appropriate.
app.use(helmet());

// Restrict cross-origin access. The site and this API are served from the same
// origin in production (via the shared proxy), so same-origin requests (which
// carry no Origin header) are always allowed; cross-origin requests are only
// permitted from the app's own published domains.
const allowedOrigins = (process.env.REPLIT_DOMAINS ?? "")
  .split(",")
  .map((d) => d.trim())
  .filter(Boolean)
  .map((d) => `https://${d}`);

// Passing the allow-list array (rather than a custom origin callback) is
// deliberate: with `cors`, denying via `callback(null, false)` makes it emit
// `Access-Control-Allow-Origin: *`. An array reflects the Origin only when it
// matches and omits the header otherwise. Same-origin requests carry no Origin
// header and never need CORS, so the production app keeps working regardless.
app.use(
  cors({
    origin: process.env.NODE_ENV === "production" ? allowedOrigins : true,
    credentials: true,
  }),
);

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use(
  session({
    secret: process.env.SESSION_SECRET || "alto-propiedades-secret",
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: process.env.NODE_ENV === "production",
      httpOnly: true,
      sameSite: process.env.NODE_ENV === "production" ? "none" as const : "lax" as const,
      maxAge: 24 * 60 * 60 * 1000,
    },
  }),
);

app.use("/api", router);

export default app;
