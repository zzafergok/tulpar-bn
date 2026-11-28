# ADR 0002: Fastify 5, Zod Single Source of Truth, and Drizzle ORM

## Status

Accepted

## Context

We need a type-safe HTTP framework, validation layer, OpenAPI documentation generator, and PostgreSQL ORM without duplicating types across schemas, DTOs, and documentation.

## Decision

- Use **Fastify 5** with `fastify-type-provider-zod` so Zod schemas drive runtime request validation, response serialization (preventing accidental field leaks like `passwordHash`), TypeScript inference, and OpenAPI spec generation.
- Use **Drizzle ORM** with PostgreSQL (`pg` pool) and `drizzle-kit` migrations separated from runtime startup.
- Use **Awilix** as the composition root (`src/container.ts`) for dependency injection.

## Consequences

- Zero drift between runtime validation, TypeScript types, and `/docs` OpenAPI schema.
- Predictable SQL generation with explicit transaction support (`withTransaction`).
