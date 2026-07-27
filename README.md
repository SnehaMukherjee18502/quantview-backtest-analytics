# 📈 QuantView – Backtest Results Viewer

## About the Project

QuantView is a full-stack web application that I built to visualize the performance of quantitative trading strategies using historical portfolio data.

The goal of this project was to build an end-to-end financial analytics platform instead of just creating a frontend dashboard. I wanted to understand how data flows from a PostgreSQL database through a backend API and finally into a modern React application.

The application allows users to analyze strategy performance through equity curves, drawdowns, daily returns, trade history, portfolio metrics, and disclosures while consuming real data from a backend service instead of relying on hardcoded mock data.

This project was developed as part of a Full Stack Engineering assignment to demonstrate practical knowledge of backend development, database design, REST APIs, and frontend integration.

---

# Features

### 📊 Portfolio Analytics

* Portfolio Overview
* Current Market Value
* Asset Allocation
* Strategy Information
* Performance Summary

### 📈 Backtest Analytics

* Equity Curve
* Drawdown Curve
* Daily Returns
* Trade History
* Performance Metrics
* Strategy Disclosures

### ⚙ Backend

* REST API built using Express
* PostgreSQL database
* Prisma ORM
* Zod request validation
* Swagger API documentation
* Centralized error handling
* Structured logging
* Rate limiting
* Security middleware
* Environment-based configuration

### 🎨 Frontend

* Responsive user interface
* Live API integration
* Interactive charts
* KPI cards
* Trade tables
* Loading states
* Empty states
* Error handling

---

# Tech Stack

### Frontend

* React
* TypeScript
* Vite
* Tailwind CSS
* Recharts

### Backend

* Node.js
* Express
* TypeScript
* Prisma ORM
* PostgreSQL

### Development Tools

* Swagger
* Zod
* ESLint
* Prettier
* Pino Logger
* Git & GitHub

---

# Project Architecture

The application follows a layered architecture where every layer has a clear responsibility.

```text
React Frontend
        │
        ▼
REST API (Express)
        │
        ▼
Controllers
        │
        ▼
Services
        │
        ▼
Repositories
        │
        ▼
Prisma ORM
        │
        ▼
PostgreSQL
```

This structure keeps the code organized, maintainable, and easy to extend.

---

# Database Design

The backend uses PostgreSQL with Prisma ORM.

The database stores information about:

* Strategies
* Portfolios
* Equity History
* Daily Returns
* Drawdown History
* Trades
* Performance Metrics
* Strategy Disclosures

Financial values are stored using Prisma's Decimal type to maintain precision and avoid floating-point inaccuracies.

---

# REST API

All endpoints are available under:

```
/api/v1
```

Implemented APIs:

* GET /strategies
* GET /portfolio
* GET /allocation
* GET /equity
* GET /drawdowns
* GET /returns
* GET /trades
* GET /metrics
* GET /disclosures

Additional Endpoints:

* GET /health
* GET /docs (Swagger Documentation)

---

# Folder Structure

```
backend/
│
├── prisma/
├── docs/
├── src/
│   ├── config/
│   ├── constants/
│   ├── controllers/
│   ├── middleware/
│   ├── repositories/
│   ├── routes/
│   ├── schemas/
│   ├── services/
│   ├── types/
│   └── utils/

frontend/
│
├── public/
├── src/
│   ├── components/
│   ├── hooks/
│   ├── lib/
│   ├── routes/
│   └── styles/
```

---

# How to Run the Project

## Backend

```bash
cd backend

npm install

npx prisma db push

npm run db:seed

npm run dev
```

## Frontend

```bash
cd frontend

npm install

npm run dev
```

---

# What I Learned

Building this project helped me gain practical experience in:

* Designing relational databases using PostgreSQL
* Working with Prisma ORM
* Building REST APIs with Express
* Structuring backend applications using Controllers, Services, and Repositories
* Connecting a React frontend with live backend APIs
* Handling loading, empty, and error states
* Creating API documentation using Swagger
* Managing source code using Git and GitHub

---

# Future Improvements

Some improvements I would like to add in the future are:

* User Authentication
* Role-Based Access Control
* Docker Support
* CI/CD Pipeline
* Live Market Data Integration
* Portfolio Benchmark Comparison
* CSV/PDF Export
* Advanced Risk Analytics
* Performance Optimization
* Redis Caching

---

# Author

**Sneha Mukherjee**

B.Tech – Computer Science & Engineering (Data Science)

---

# Final Note

This project represents my effort to build a complete end-to-end application by applying clean coding practices, structured backend architecture, database design, REST API development, and frontend integration. Throughout the development process, I focused not only on making the application work but also on writing maintainable code, following good engineering practices, and understanding how different parts of a full-stack application interact with each other.

Thank you for taking the time to review my project. I hope it reflects both my technical skills and my willingness to learn and build better software.
