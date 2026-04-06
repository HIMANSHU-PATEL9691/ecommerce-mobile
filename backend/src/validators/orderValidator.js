export function validateNewOrderInput(payload = {}) {
  if (!Array.isArray(payload.items) || payload.items.length === 0) {
    return "Order items are required";
  }

  if (!String(payload.userName || "").trim()) {
    return "Customer name is required";
  }

  if (!String(payload.userEmail || "").trim()) {
    return "Customer email is required";
  }

  if (!String(payload.userPhone || "").trim()) {
    return "Customer phone is required";
  }

  const shipping = payload.shippingAddress || {};
  const requiredShipping = ["fullName", "phone", "line1", "city", "state", "postalCode", "country"];
  for (const key of requiredShipping) {
    if (!String(shipping[key] || "").trim()) {
      return `Shipping address ${key} is required`;
    }
  }

  const billing = payload.billingAddress || {};
  const requiredBilling = ["fullName", "phone", "line1", "city", "state", "postalCode", "country"];
  for (const key of requiredBilling) {
    if (!String(billing[key] || "").trim()) {
      return `Billing address ${key} is required`;
    }
  }

  const method = payload.payment?.method;
  if (!["cod", "upi", "card"].includes(method)) {
    return "Valid payment method is required";
  }

  return null;
}

export function normalizeOrderUser(payload = {}) {
  const name = String(payload.userName || "Guest Customer").trim();
  const email = String(payload.userEmail || "guest@example.com").trim();
  const phone = String(payload.userPhone || "").trim();
  const id = String(payload.userId || `USR-${Date.now().toString().slice(-6)}`);

  return { name, email, phone, id };
}

export function normalizeAddress(address = {}, fallbackName = "", fallbackPhone = "") {
  return {
    fullName: String(address.fullName || fallbackName).trim(),
    phone: String(address.phone || fallbackPhone).trim(),
    line1: String(address.line1 || "").trim(),
    line2: String(address.line2 || "").trim(),
    city: String(address.city || "").trim(),
    state: String(address.state || "").trim(),
    postalCode: String(address.postalCode || "").trim(),
    country: String(address.country || "India").trim(),
  };
}

export function normalizePayment(payment = {}) {
  const method = payment.method;
  if (method === "upi") {
    return {
      method: "upi",
      status: payment.status === "pending" ? "pending" : "paid",
      transactionId: String(payment.transactionId || `UPI-${Date.now().toString().slice(-8)}`),
    };
  }

  if (method === "card") {
    const cardLast4 = String(payment.cardLast4 || "").replace(/\D/g, "").slice(-4);
    return {
      method: "card",
      status: payment.status === "pending" ? "pending" : "paid",
      transactionId: String(payment.transactionId || `CARD-${Date.now().toString().slice(-8)}`),
      cardLast4,
    };
  }

  return {
    method: "cod",
    status: "pending",
  };
}
