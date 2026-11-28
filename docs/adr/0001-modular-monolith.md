# ADR 0001: Modular Monolith Architecture

## Status

Accepted

## Context

TULPAR-BN is a domain-neutral Node.js backend template designed to start lean as a single deployable unit while preserving clean module boundaries so any domain module can later be extracted into an independent service if scaling requires it.

## Decision

- Organize business domains as isolated feature modules under `src/modules/<feature>/`.
- Enforce strict unidirectional dependencies: `routes -> controller -> service -> repository -> db`.
- Prohibit direct cross-module internal imports via ESLint (`@modules/<name>` public `index.ts` barrel only).
- Isolate framework-agnostic infrastructure in `src/core/` without any business logic.
- Isolate environment parsing exclusively in `src/config/env.ts` (enforced by ESLint).

## Consequences

- Fast local development, single CI/CD pipeline, and transactional consistency across modules.
- Clear boundaries enable future service extraction and easy unit testing with mocked repositories.
