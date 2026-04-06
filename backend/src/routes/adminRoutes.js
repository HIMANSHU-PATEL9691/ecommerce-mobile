import {
  adminCreateProductController,
  adminDeleteOrderController,
  adminDeleteProductController,
  adminListCustomersController,
  adminListHistoryController,
  adminListOrdersController,
  adminListProductsController,
  adminUpdateOrderStatusController,
  adminUpdateProductController,
  dashboardController,
} from "../controllers/adminController.js";

export function registerAdminRoutes(router) {
  const auth = { auth: "admin" };

  router.add("GET", "/api/admin/dashboard", dashboardController, auth);

  router.add("GET", "/api/admin/products", adminListProductsController, auth);
  router.add("POST", "/api/admin/products", adminCreateProductController, auth);
  router.add("PUT", "/api/admin/products/:id", adminUpdateProductController, auth);
  router.add("DELETE", "/api/admin/products/:id", adminDeleteProductController, auth);

  router.add("GET", "/api/admin/orders", adminListOrdersController, auth);
  router.add("PATCH", "/api/admin/orders/:id/status", adminUpdateOrderStatusController, auth);
  router.add("DELETE", "/api/admin/orders/:id", adminDeleteOrderController, auth);

  router.add("GET", "/api/admin/customers", adminListCustomersController, auth);
  router.add("GET", "/api/admin/history", adminListHistoryController, auth);
}
