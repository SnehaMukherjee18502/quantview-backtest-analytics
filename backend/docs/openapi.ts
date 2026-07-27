export const openApiDocument = {
  openapi: "3.0.3",
  info: {
    title: "QuantView API",
    version: "1.0.0",
    description: "API for quantitative portfolio analytics and backtest visualization.",
  },
  servers: [{ url: "/", description: "Current server" }],
  paths: {
    "/health": {
      get: {
        summary: "Get service health",
        responses: {
          "200": {
            description: "Service is healthy",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["success", "message", "timestamp", "requestId", "data"],
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string", example: "Success" },
                    timestamp: { type: "string", format: "date-time" },
                    requestId: { type: "string" },
                    data: {
                      type: "object",
                      required: ["service", "status", "environment"],
                      properties: {
                        service: { type: "string", example: "quantview-backend" },
                        status: { type: "string", example: "healthy" },
                        environment: { type: "string", example: "production" },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    "/api/v1/strategies": {
      get: { summary: "List strategies", responses: { "200": { description: "Strategy metadata" } } },
    },
    "/api/v1/portfolio": {
      get: {
        summary: "Get portfolio summary",
        parameters: [{ name: "strategyId", in: "query", schema: { type: "string", format: "uuid" } }],
        responses: { "200": { description: "Portfolio summary" } },
      },
    },
    "/api/v1/allocation": {
      get: {
        summary: "Get realised allocation",
        responses: { "200": { description: "Allocation weights" } },
      },
    },
    "/api/v1/equity": {
      get: { summary: "Get equity history", responses: { "200": { description: "Daily NAV observations" } } },
    },
    "/api/v1/drawdowns": {
      get: { summary: "Get drawdown history", responses: { "200": { description: "Daily drawdowns" } } },
    },
    "/api/v1/returns": {
      get: { summary: "Get daily returns", responses: { "200": { description: "Daily decimal returns" } } },
    },
    "/api/v1/trades": {
      get: {
        summary: "Get filtered, sorted, paginated trades",
        parameters: [
          { name: "portfolioId", in: "query", schema: { type: "string", format: "uuid" } },
          { name: "page", in: "query", schema: { type: "integer", minimum: 1 } },
          { name: "limit", in: "query", schema: { type: "integer", maximum: 200 } },
          { name: "q", in: "query", schema: { type: "string" } },
          { name: "side", in: "query", schema: { type: "string", enum: ["LONG", "SHORT"] } },
          { name: "status", in: "query", schema: { type: "string", enum: ["CLOSED", "STOPPED", "TARGET"] } },
        ],
        responses: { "200": { description: "Paginated trades" } },
      },
    },
    "/api/v1/metrics": {
      get: {
        summary: "Get latest calculated metrics",
        responses: { "200": { description: "Performance metrics" } },
      },
    },
    "/api/v1/disclosures": {
      get: {
        summary: "Get strategy disclosures",
        responses: { "200": { description: "Regulatory disclosures" } },
      },
    },
  },
} as const;
