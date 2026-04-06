import { useCart } from "@/context/CartContext";
import { Link } from "react-router-dom";
import { Trash2, Plus, Minus, ShoppingBag, ChevronRight, Home, Shield, Truck, RotateCcw } from "lucide-react";

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(price);
}

export default function Cart() {
  const { items, removeFromCart, updateQuantity, totalPrice, clearCart } = useCart();

  if (items.length === 0) {
    return (
      <div className="container py-20 text-center">
        <ShoppingBag className="h-20 w-20 mx-auto text-muted-foreground/20" />
        <h1 className="mt-4 text-2xl font-bold">Your Cart is Empty</h1>
        <p className="mt-2 text-sm text-muted-foreground">Looks like you haven't added anything yet.</p>
        <Link
          to="/products"
          className="mt-6 inline-block bg-primary text-primary-foreground px-8 py-3 rounded font-bold text-sm hover:opacity-90 transition-opacity"
        >
          Browse Mobiles
        </Link>
      </div>
    );
  }

  const savings = items.reduce((sum, item) => {
    const save = item.product.originalPrice ? (item.product.originalPrice - item.product.price) * item.quantity : 0;
    return sum + save;
  }, 0);

  return (
    <div className="min-h-screen bg-background">
      <div className="container py-4 max-w-5xl">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1 text-xs text-muted-foreground mb-4">
          <Link to="/" className="flex items-center gap-1 hover:text-primary transition-colors">
            <Home className="h-3 w-3" /> Home
          </Link>
          <ChevronRight className="h-3 w-3" />
          <span className="text-foreground font-medium">Cart</span>
        </nav>

        <h1 className="text-xl font-bold mb-4">Shopping Cart ({items.length} {items.length === 1 ? "item" : "items"})</h1>

        <div className="flex flex-col md:flex-row gap-6">
          {/* Cart Items */}
          <div className="flex-1 space-y-3">
            {items.map((item) => (
              <div key={item.product.id} className="flex gap-4 bg-card rounded-lg border border-border p-4">
                <Link to={`/product/${item.product.id}`} className="shrink-0">
                  <img src={item.product.image} alt={item.product.name} className="h-24 w-24 rounded object-cover bg-muted" />
                </Link>
                <div className="flex-1 min-w-0">
                  <Link to={`/product/${item.product.id}`}>
                    <h3 className="text-sm font-bold hover:text-primary transition-colors">{item.product.name}</h3>
                  </Link>
                  <p className="text-xs text-muted-foreground mt-0.5">{item.product.brand} · {item.product.condition === "new" ? "New" : "Pre-Owned"}</p>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-lg font-extrabold text-price">{formatPrice(item.product.price)}</span>
                    {item.product.originalPrice && (
                      <span className="text-xs text-mrp line-through">{formatPrice(item.product.originalPrice)}</span>
                    )}
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex items-center border border-border rounded overflow-hidden">
                      <button
                        onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                        className="h-8 w-8 flex items-center justify-center hover:bg-muted transition-colors disabled:opacity-30"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="h-8 w-10 flex items-center justify-center text-sm font-bold border-x border-border">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                        disabled={item.quantity >= item.product.stock}
                        className="h-8 w-8 flex items-center justify-center hover:bg-muted transition-colors disabled:opacity-30"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                    <button
                      onClick={() => removeFromCart(item.product.id)}
                      className="flex items-center gap-1 text-xs text-primary hover:underline font-medium"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
            <button onClick={clearCart} className="text-xs text-primary font-medium hover:underline">
              Remove All Items
            </button>
          </div>

          {/* Order Summary */}
          <div className="md:w-80 shrink-0">
            <div className="bg-card rounded-lg border border-border p-5 sticky top-40">
              <h2 className="font-bold text-sm uppercase tracking-wider text-muted-foreground mb-4">Order Summary</h2>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal ({items.reduce((s, i) => s + i.quantity, 0)} items)</span>
                  <span className="font-semibold">{formatPrice(totalPrice)}</span>
                </div>
                {savings > 0 && (
                  <div className="flex justify-between text-discount">
                    <span>Discount</span>
                    <span className="font-semibold">-{formatPrice(savings)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Delivery</span>
                  <span className="font-semibold text-success">FREE</span>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-border flex justify-between items-center">
                <span className="font-bold text-base">Total</span>
                <span className="font-extrabold text-xl text-price">{formatPrice(totalPrice)}</span>
              </div>
              <Link to="/checkout" className="mt-4 block w-full bg-primary text-primary-foreground py-3 rounded font-bold text-sm hover:opacity-90 transition-opacity text-center">
                Proceed to Checkout
              </Link>

              {/* Trust */}
              <div className="mt-4 grid grid-cols-3 gap-2 pt-4 border-t border-border">
                {[
                  { icon: Shield, label: "Secure" },
                  { icon: Truck, label: "Free Ship" },
                  { icon: RotateCcw, label: "Returns" },
                ].map(({ icon: Icon, label }) => (
                  <div key={label} className="flex flex-col items-center gap-1">
                    <Icon className="h-4 w-4 text-primary" />
                    <span className="text-[9px] font-medium text-muted-foreground">{label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
