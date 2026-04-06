import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "@/context/CartContext";
import { ChevronRight, Home, CreditCard, Truck, User } from "lucide-react";
import { useCustomerAuth } from "@/context/CustomerAuthContext";

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);
}

type PaymentMethod = "cod" | "upi" | "card";

const initialAddress = {
  fullName: "",
  phone: "",
  line1: "",
  line2: "",
  city: "",
  state: "",
  postalCode: "",
  country: "India",
};

export default function Checkout() {
  const navigate = useNavigate();
  const { items, totalPrice, checkout } = useCart();
  const { customer, isAuthenticated, loading } = useCustomerAuth();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [shippingAddress, setShippingAddress] = useState(initialAddress);
  const [billingSameAsShipping, setBillingSameAsShipping] = useState(true);
  const [billingAddress, setBillingAddress] = useState(initialAddress);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cod");
  const [upiId, setUpiId] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardName, setCardName] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [notes, setNotes] = useState("");
  const [placingOrder, setPlacingOrder] = useState(false);
  const [error, setError] = useState("");

  const totalItems = useMemo(() => items.reduce((sum, item) => sum + item.quantity, 0), [items]);

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      navigate("/login", { replace: true });
    }
  }, [isAuthenticated, loading, navigate]);

  useEffect(() => {
    if (!customer) return;
    setFullName(customer.name || "");
    setEmail(customer.email || "");
    setPhone(customer.phone || "");
    setShippingAddress((prev) => ({ ...prev, fullName: customer.name || prev.fullName, phone: customer.phone || prev.phone }));
    setBillingAddress((prev) => ({ ...prev, fullName: customer.name || prev.fullName, phone: customer.phone || prev.phone }));
  }, [customer]);

  if (!isAuthenticated) return null;

  if (items.length === 0) {
    return (
      <div className="container py-20 text-center">
        <h1 className="text-2xl font-bold">Your cart is empty</h1>
        <p className="mt-2 text-sm text-muted-foreground">Add products before checkout.</p>
        <Link to="/products" className="mt-6 inline-block rounded bg-primary px-8 py-3 text-sm font-bold text-primary-foreground">
          Browse Mobiles
        </Link>
      </div>
    );
  }

  const validateRequiredAddress = (address: typeof initialAddress) => {
    return (
      address.fullName.trim() &&
      address.phone.trim() &&
      address.line1.trim() &&
      address.city.trim() &&
      address.state.trim() &&
      address.postalCode.trim() &&
      address.country.trim()
    );
  };

  const handlePlaceOrder = async () => {
    setError("");

    if (!fullName.trim() || !email.trim() || !phone.trim()) {
      setError("Please fill customer name, email, and phone.");
      return;
    }

    if (!validateRequiredAddress(shippingAddress)) {
      setError("Please complete all required shipping address fields.");
      return;
    }

    if (!billingSameAsShipping && !validateRequiredAddress(billingAddress)) {
      setError("Please complete all required billing address fields.");
      return;
    }

    if (paymentMethod === "upi" && !upiId.trim()) {
      setError("Please enter UPI ID.");
      return;
    }

    if (paymentMethod === "card") {
      if (!cardNumber.trim() || !cardName.trim() || !expiry.trim() || !cvv.trim()) {
        setError("Please enter complete card payment details.");
        return;
      }
    }

    const resolvedBilling = billingSameAsShipping ? shippingAddress : billingAddress;

    const payment =
      paymentMethod === "cod"
        ? { method: "cod" as const, status: "pending" as const }
        : paymentMethod === "upi"
          ? {
              method: "upi" as const,
              status: "paid" as const,
              transactionId: `UPI-${Date.now().toString().slice(-8)}`,
            }
          : {
              method: "card" as const,
              status: "paid" as const,
              transactionId: `CARD-${Date.now().toString().slice(-8)}`,
              cardLast4: cardNumber.replace(/\s+/g, "").slice(-4),
            };

    setPlacingOrder(true);
    const success = await checkout({
      fullName,
      email,
      phone,
      shippingAddress,
      billingAddress: resolvedBilling,
      payment,
      notes,
    });
    setPlacingOrder(false);

    if (success) {
      navigate("/", { replace: true });
    }
  };

  const renderAddressForm = (
    label: string,
    value: typeof initialAddress,
    onChange: (next: typeof initialAddress) => void
  ) => (
    <div className="rounded-lg border p-4 space-y-3">
      <h3 className="font-semibold">{label}</h3>
      <input
        className="w-full rounded border px-3 py-2 text-sm"
        placeholder="Full name"
        value={value.fullName}
        onChange={(e) => onChange({ ...value, fullName: e.target.value })}
      />
      <input
        className="w-full rounded border px-3 py-2 text-sm"
        placeholder="Phone"
        value={value.phone}
        onChange={(e) => onChange({ ...value, phone: e.target.value })}
      />
      <input
        className="w-full rounded border px-3 py-2 text-sm"
        placeholder="Address line 1"
        value={value.line1}
        onChange={(e) => onChange({ ...value, line1: e.target.value })}
      />
      <input
        className="w-full rounded border px-3 py-2 text-sm"
        placeholder="Address line 2 (optional)"
        value={value.line2}
        onChange={(e) => onChange({ ...value, line2: e.target.value })}
      />
      <div className="grid grid-cols-2 gap-3">
        <input
          className="w-full rounded border px-3 py-2 text-sm"
          placeholder="City"
          value={value.city}
          onChange={(e) => onChange({ ...value, city: e.target.value })}
        />
        <input
          className="w-full rounded border px-3 py-2 text-sm"
          placeholder="State"
          value={value.state}
          onChange={(e) => onChange({ ...value, state: e.target.value })}
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <input
          className="w-full rounded border px-3 py-2 text-sm"
          placeholder="Postal code"
          value={value.postalCode}
          onChange={(e) => onChange({ ...value, postalCode: e.target.value })}
        />
        <input
          className="w-full rounded border px-3 py-2 text-sm"
          placeholder="Country"
          value={value.country}
          onChange={(e) => onChange({ ...value, country: e.target.value })}
        />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <div className="container py-4 max-w-6xl">
        <nav className="mb-4 flex items-center gap-1 text-xs text-muted-foreground">
          <Link to="/" className="flex items-center gap-1 hover:text-primary transition-colors">
            <Home className="h-3 w-3" /> Home
          </Link>
          <ChevronRight className="h-3 w-3" />
          <Link to="/cart" className="hover:text-primary transition-colors">Cart</Link>
          <ChevronRight className="h-3 w-3" />
          <span className="font-medium text-foreground">Checkout</span>
        </nav>

        <h1 className="mb-4 text-2xl font-bold">Checkout</h1>

        <div className="grid gap-6 md:grid-cols-[1fr_340px]">
          <div className="space-y-5">
            <div className="rounded-lg border p-4 space-y-3">
              <h2 className="flex items-center gap-2 text-lg font-semibold"><User className="h-4 w-4" />Customer Information</h2>
              <div className="grid md:grid-cols-2 gap-3">
                <input className="w-full rounded border px-3 py-2 text-sm" placeholder="Full name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
                <input className="w-full rounded border px-3 py-2 text-sm" placeholder="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <input className="w-full rounded border px-3 py-2 text-sm" placeholder="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>

            {renderAddressForm("Shipping Address", shippingAddress, setShippingAddress)}

            <div className="rounded-lg border p-4 space-y-3">
              <label className="flex items-center gap-2 text-sm font-medium">
                <input
                  type="checkbox"
                  checked={billingSameAsShipping}
                  onChange={(e) => setBillingSameAsShipping(e.target.checked)}
                  className="accent-primary"
                />
                Billing address same as shipping
              </label>
              {!billingSameAsShipping && renderAddressForm("Billing Address", billingAddress, setBillingAddress)}
            </div>

            <div className="rounded-lg border p-4 space-y-3">
              <h2 className="flex items-center gap-2 text-lg font-semibold"><CreditCard className="h-4 w-4" />Payment</h2>
              <div className="grid gap-2">
                <label className="flex items-center gap-2 text-sm"><input type="radio" checked={paymentMethod === "cod"} onChange={() => setPaymentMethod("cod")} />Cash on Delivery</label>
                <label className="flex items-center gap-2 text-sm"><input type="radio" checked={paymentMethod === "upi"} onChange={() => setPaymentMethod("upi")} />UPI Payment</label>
                <label className="flex items-center gap-2 text-sm"><input type="radio" checked={paymentMethod === "card"} onChange={() => setPaymentMethod("card")} />Card Payment</label>
              </div>

              {paymentMethod === "upi" && (
                <input
                  className="w-full rounded border px-3 py-2 text-sm"
                  placeholder="UPI ID (example@upi)"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                />
              )}

              {paymentMethod === "card" && (
                <div className="grid gap-3">
                  <input className="w-full rounded border px-3 py-2 text-sm" placeholder="Card number" value={cardNumber} onChange={(e) => setCardNumber(e.target.value)} />
                  <input className="w-full rounded border px-3 py-2 text-sm" placeholder="Name on card" value={cardName} onChange={(e) => setCardName(e.target.value)} />
                  <div className="grid grid-cols-2 gap-3">
                    <input className="w-full rounded border px-3 py-2 text-sm" placeholder="MM/YY" value={expiry} onChange={(e) => setExpiry(e.target.value)} />
                    <input className="w-full rounded border px-3 py-2 text-sm" placeholder="CVV" value={cvv} onChange={(e) => setCvv(e.target.value)} />
                  </div>
                </div>
              )}
            </div>

            <div className="rounded-lg border p-4 space-y-3">
              <h2 className="text-lg font-semibold">Order Notes (optional)</h2>
              <textarea
                className="w-full rounded border px-3 py-2 text-sm min-h-24"
                placeholder="Any delivery instructions"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          </div>

          <aside className="h-fit rounded-lg border p-5 md:sticky md:top-24">
            <h2 className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-muted-foreground">
              <Truck className="h-4 w-4" /> Order Summary
            </h2>

            <div className="space-y-3 text-sm">
              {items.map((item) => (
                <div key={item.product.id} className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium">{item.product.name}</p>
                    <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                  </div>
                  <p className="font-semibold">{formatPrice(item.product.price * item.quantity)}</p>
                </div>
              ))}
            </div>

            <div className="mt-4 border-t pt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Items ({totalItems})</span>
                <span>{formatPrice(totalPrice)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Delivery</span>
                <span className="text-success">FREE</span>
              </div>
              <div className="flex justify-between text-base font-bold pt-2 border-t">
                <span>Total</span>
                <span>{formatPrice(totalPrice)}</span>
              </div>
            </div>

            {error && <p className="mt-3 text-xs text-destructive">{error}</p>}

            <button
              onClick={() => void handlePlaceOrder()}
              disabled={placingOrder}
              className="mt-4 w-full rounded bg-primary py-3 text-sm font-bold text-primary-foreground hover:opacity-90 disabled:opacity-50"
            >
              {placingOrder ? "Placing Order..." : "Place Order"}
            </button>
          </aside>
        </div>
      </div>
    </div>
  );
}
