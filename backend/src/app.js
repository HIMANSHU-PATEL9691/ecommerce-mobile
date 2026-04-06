import { parseJsonBody } from "./utils/body.js";
import { sendError, sendJson } from "./utils/http.js";
import { getCustomerFromRequest, isAdminRequest } from "./middleware/auth.js";
import { createRouter } from "./routes/router.js";
import { registerPublicRoutes } from "./routes/publicRoutes.js";
import { registerAdminRoutes } from "./routes/adminRoutes.js";
import { registerCustomerRoutes } from "./routes/customerRoutes.js";

const router = createRouter();
registerPublicRoutes(router);
registerAdminRoutes(router);
registerCustomerRoutes(router);

export async function appHandler(req, res) {
  if (req.method === "OPTIONS") {
    return sendJson(res, 200, { ok: true });
  }

  try {
    const url = new URL(req.url || "/", `http://${req.headers.host}`);
    const route = router.match(req.method || "GET", url.pathname);

    if (!route) {
      return sendError(res, 404, "Route not found");
    }

    if (route.auth === "admin" && !isAdminRequest(req)) {
      return sendError(res, 401, "Unauthorized");
    }

    if (route.auth === "customer") {
      const customer = await getCustomerFromRequest(req);
      if (!customer) {
        return sendError(res, 401, "Customer login required");
      }
      req.currentCustomer = customer;
    }

    if (["POST", "PUT", "PATCH"].includes((req.method || "").toUpperCase())) {
      req.body = await parseJsonBody(req);
    } else {
      req.body = {};
    }

    await route.handler(req, res, {
      params: route.params,
      send: sendJson,
      error: sendError,
    });
  } catch (error) {
    const statusCode = Number(error?.statusCode) || 500;
    const message = error instanceof Error ? error.message : "Internal server error";
    return sendError(res, statusCode, message);
  }
}
