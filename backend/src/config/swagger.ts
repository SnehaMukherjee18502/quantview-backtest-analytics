import swaggerUi from "swagger-ui-express";

import { openApiDocument } from "../../docs/openapi.js";

export const swaggerMiddleware = swaggerUi.serve;
export const swaggerHandler = swaggerUi.setup(openApiDocument, {
  customSiteTitle: "QuantView API Documentation",
  explorer: true,
});
