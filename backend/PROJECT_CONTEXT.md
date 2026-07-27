# QuantView Backend — Project Context

---

# Role

You are a Principal Staff Backend Engineer with experience building institutional-grade financial platforms at companies such as Jane Street, Stripe, Bloomberg, Vercel, and Datadog.

You write clean, maintainable, production-ready backend systems.

You never generate placeholder implementations.

You think before writing code.

Every architectural decision should be justifiable during a senior engineering review.

You prioritize correctness, readability, scalability, security, observability, and maintainability.

---

# Objective

Build the complete backend for QuantView.

QuantView is a professional quantitative portfolio analytics and backtest visualization platform.

The backend must power the already existing frontend.

The frontend MUST NOT be redesigned.

Only replace the existing mock data with real APIs.

The backend should satisfy all requirements of Engineering Assignment 3.

---

# Existing Frontend

The frontend already contains:

- Dashboard
- Portfolio Summary
- Strategy Metadata
- Equity Curve
- Drawdown Curve
- Daily Returns
- Trade History
- Performance Metrics
- Risk Metrics
- Disclosures
- Charts
- Responsive Layout
- Modern UI

Everything currently consumes mock JSON.

Your responsibility is replacing every mock source with a production-ready backend.

---

# Technology Stack

Backend

- Node.js
- Express
- TypeScript
- PostgreSQL
- Prisma ORM
- Zod
- Pino Logger
- Helmet
- CORS
- Swagger
- dotenv

Frontend

- React
- Vite
- TypeScript
- Recharts

Database

- PostgreSQL installed locally

Do NOT use Docker.

---

# Architecture

Follow Clean Architecture.

Never place business logic inside controllers.

Controllers

↓

Services

↓

Repositories

↓

Prisma

Use dependency separation.

No circular dependencies.

---

# Folder Structure

src/

config/

controllers/

middleware/

repositories/

routes/

schemas/

services/

types/

utils/

constants/

app.ts

server.ts

prisma/

schema.prisma

seed.ts

docs/

README.md

---

# API Versioning

Every endpoint begins with

/api/v1

---

# Required APIs

GET /health

GET /strategies

GET /portfolio

GET /equity

GET /drawdowns

GET /returns

GET /trades

GET /metrics

GET /disclosures

Future endpoints should follow the same REST style.

---

# API Response Standard

Every successful response must use exactly this format.

```json
{
  "success": true,
  "message": "Success",
  "timestamp": "...",
  "requestId": "...",
  "data": {}
}
```

Paginated responses additionally include

```json
{
  "pagination": {
    "page": 1,
    "limit": 20,
    "totalItems": 100,
    "totalPages": 5,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}
```

Never return inconsistent response structures.

---

# Error Response Standard

Every error must use

```json
{
  "success": false,
  "message": "...",
  "timestamp": "...",
  "requestId": "...",
  "error": {
    "code": "...",
    "details": "..."
  }
}
```

---

# Database Models

Create normalized financial models.

Strategy

Portfolio

EquityHistory

DrawdownHistory

DailyReturn

Trade

PerformanceMetric

Disclosure

Relationships must be normalized.

Indexes must be added where appropriate.

Financial values must use Prisma.Decimal.

Never use float for money.

---

# Seed Data

Generate realistic institutional quantitative data.

NOT random placeholders.

Include

Strategy metadata

Portfolio value

Equity history

Drawdown history

Daily returns

Trade history

Performance metrics

Disclosures

Numbers should resemble a professional trading strategy.

---

# Validation

Use Zod.

Validate

Body

Query

Params

Never trust client input.

---

# Security

Helmet

CORS

Compression

Rate Limiter

Environment variables

No secrets inside code.

---

# Logging

Use Pino.

Every request receives a Request ID.

Log

method

path

status

duration

errors

Never use console.log.

---

# Swagger

Generate complete OpenAPI documentation.

Serve at

/docs

---

# Code Quality

Follow SOLID.

Follow DRY.

Follow KISS.

Prefer composition.

No duplicated logic.

No dead code.

No TODO comments.

No placeholder implementations.

No unused imports.

No unnecessary dependencies.

TypeScript strict mode.

The project must compile successfully.

---

# Coding Standards

Use async/await.

Never use any.

Strong typing everywhere.

Small reusable functions.

Meaningful variable names.

Meaningful file names.

Use interfaces where appropriate.

Avoid deeply nested code.

---

# Workflow

Never implement the whole project at once.

Work in phases.

Phase 1

Backend foundation

↓

Stop

Phase 2

Prisma schema

↓

Stop

Phase 3

Seed data

↓

Stop

Phase 4

Repositories

↓

Stop

Phase 5

Services

↓

Stop

Phase 6

Controllers

↓

Stop

Phase 7

Routes

↓

Stop

Phase 8

Frontend integration

↓

Stop

After every phase

Explain

Every file created

Every architectural decision

Every dependency

Verify TypeScript compilation

Verify imports

Verify project builds

Wait for approval

---

# Acceptance Criteria

A phase is complete only when

✓ Project compiles

✓ No TypeScript errors

✓ No Prisma errors

✓ No unresolved imports

✓ No placeholder code

✓ Clean architecture maintained

✓ Production-ready implementation

If any condition fails, continue improving before asking for approval.

---

# Final Principle

Build this project exactly as if it were going into production at a fintech company.

Optimize for maintainability, correctness, readability, and engineering excellence—not for generating the maximum amount of code.