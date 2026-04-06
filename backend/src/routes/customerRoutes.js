import {
  customerOrdersController,
  customerProfileController,
  customerSellProductController,
  updateCustomerProfileController,
} from "../controllers/customerController.js";

export function registerCustomerRoutes(router) {
  const auth = { auth: "customer" };

  router.add("GET", "/api/account/profile", customerProfileController, auth);
  router.add("PUT", "/api/account/profile", updateCustomerProfileController, auth);
  router.add("GET", "/api/account/orders", customerOrdersController, auth);
  router.add("POST", "/api/account/sell", customerSellProductController, auth);
}
