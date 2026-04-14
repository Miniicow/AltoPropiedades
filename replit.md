# Alto Propiedades

## Overview

Bank foreclosure property marketplace for Mexico. Built as a pnpm workspace monorepo with a React+Vite frontend and Express API backend.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite + Tailwind CSS + shadcn/ui
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **File storage**: Google Cloud Storage (Replit Object Storage)

## Features

### Public Site
- Homepage with hero, featured properties, summary stats
- Property catalog with filters (type, state, judicial status, price range, search)
- Property detail pages with image gallery, features, inquiry form
- Contact form for requesting property information

### Admin Panel (/admin)
- Session-based authentication (username: admin, password: admin123)
- Dashboard with property metrics
- CRUD for properties with image upload via presigned URLs
- Lead/inquiry management

## Data Models

- **Properties**: Bank foreclosure listings with type, location, price, judicial status, images, features
- **Leads**: Contact inquiries linked to properties
- **Admin Users**: Admin authentication credentials

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

## Project Structure

- `artifacts/alto-propiedades/` — React+Vite frontend
- `artifacts/api-server/` — Express API server
- `lib/api-spec/` — OpenAPI specification
- `lib/api-client-react/` — Generated React Query hooks
- `lib/api-zod/` — Generated Zod validation schemas
- `lib/db/` — Database schema and connection (Drizzle ORM)

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
