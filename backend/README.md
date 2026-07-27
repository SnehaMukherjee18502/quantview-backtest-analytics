# QuantView Backend

Production backend foundation for QuantView's portfolio analytics platform.

## Setup

1. Copy `.env.example` to `.env` and set the PostgreSQL connection string.
2. Run `npm run dev`.
3. Open `http://127.0.0.1:3000/docs` for API documentation.

## Commands

- `npm run dev` — start the development server.
- `npm run build` — compile TypeScript to `dist`.
- `npm run typecheck` — verify TypeScript without emitting files.
- `npm run prisma:validate` — validate the Prisma configuration.
