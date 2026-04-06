import {
  loginAdminController,
  loginCustomerController,
  meCustomerController,
  logoutCustomerController,
  registerCustomerController,
} from "../controllers/authController.js";
import {
  createOrderController,
  getProductByIdController,
  healthController,
  listProductsController,
} from "../controllers/publicController.js";

export function registerPublicRoutes(router) {
  router.add("GET", "/api/health", healthController);

  router.add("POST", "/api/admin/login", loginAdminController);

  router.add("POST", "/api/auth/register", registerCustomerController);
  router.add("POST", "/api/auth/login", loginCustomerController);
  router.add("POST", "/api/auth/logout", logoutCustomerController, { auth: "customer" });
  router.add("GET", "/api/auth/me", meCustomerController, { auth: "customer" });

  router.add("GET", "/api/products", listProductsController);
  router.add("GET", "/api/products/:id", getProductByIdController);
  router.add("POST", "/api/orders", createOrderController, { auth: "customer" });
}
