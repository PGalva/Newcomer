# Newcomer API

Rails 8.1 in API mode, backed by PostgreSQL 17. It serves JSON to the React app in [`../web`](../web).

```bash
docker compose up -d db   # from the repo root
bundle install
bin/rails db:prepare
bin/rails server          # http://localhost:3000
bin/ci                    # RuboCop, bundler-audit, Brakeman, tests, seeds
```

| Endpoint | What it returns |
|---|---|
| `GET /up` | 200 if the app boots (Rails built-in, for load balancers) |
| `GET /api/v1/health` | `{ status, database, rails }`; 503 if Postgres is unreachable |

Decisions: [ADR 0016](../../docs/adr/0016-rails-api-postgres.md) (why Rails + Postgres), [ADR 0017](../../docs/adr/0017-monorepo.md) (why one repo).
