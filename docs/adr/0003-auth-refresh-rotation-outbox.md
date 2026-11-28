# ADR 0003: Refresh Token Rotation, Reuse Detection, and Transactional Outbox

## Status

Accepted

## Context

Stateless JWTs alone cannot revoke compromised sessions, and emitting side-effect jobs/events outside database transactions can leave systems inconsistent.

## Decision

- Issue short-lived JWT access tokens (`15m`) paired with opaque/JWT refresh tokens (`30d`) stored as SHA-256 hashes in PostgreSQL with a `familyId`.
- Rotate refresh tokens on every refresh; if a revoked token is presented again (reuse detected), immediately revoke the entire token family.
- Store domain events in a transactional `outbox_events` table inside the same DB transaction and publish asynchronously via a BullMQ worker.
- Hash passwords using `argon2id`.

## Consequences

- Compromise of a refresh token is detected and contained automatically.
- Domain events are guaranteed at-least-once delivery without dual-write race conditions.
