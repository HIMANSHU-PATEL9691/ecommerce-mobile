import { useParams, Link } from "react-router-dom";
import { useCart } from "@/context/CartContext";
import { ShoppingCart, Heart, ChevronRight, Home, Shield, Truck, RotateCcw, Zap, Star } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import { useAdmin } from "@/context/AdminContext";

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(price);
}

export default function ProductDetail() {
  const { id } = useParams();
  const { products } = useAdmin();
  const { addToCart } = useCart();
  const product = products.find((p) => p.id === id);

  if (!product) {
    return (
      <div className="container py-20 text-center">
        <p className="text-lg font-bold">Product not found</p>
        <Link to="/products" className="mt-4 inline-block text-primary text-sm hover:underline">Back to products</Link>
      </div>
    );
  }

  const related = products.filter((p) => p.id !== product.id && p.brand === product.brand).slice(0, 4);
  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;
  const emiPrice = Math.round(product.price / 12);

  return (
    <div className="min-h-screen bg-background">
      <div className="container py-4">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1 text-xs text-muted-foreground mb-4">
          <Link to="/" className="flex items-center gap-1 hover:text-primary transition-colors">
            <Home className="h-3 w-3" /> Home
          </Link>
          <ChevronRight className="h-3 w-3" />
          <Link to="/products" className="hover:text-primary transition-colors">Mobiles</Link>
          <ChevronRight className="h-3 w-3" />
          <Link to={`/products?brand=${product.brand}`} className="hover:text-primary transition-colors">{product.brand}</Link>
          <ChevronRight className="h-3 w-3" />
          <span className="text-foreground font-medium truncate max-w-[150px]">{product.name}</span>
        </nav>

        <div className="bg-card rounded-lg border border-border p-4 md:p-8">
          <div className="grid md:grid-cols-2 gap-8">
            {/* Image */}
            <div className="relative">
              <div className="aspect-square flex items-center justify-center bg-muted/30 rounded-lg p-8">
                <img src={product.image} alt={product.name} className="max-h-full max-w-full object-contain" />
              </div>
              <button className="absolute top-4 right-4 h-10 w-10 flex items-center justify-center rounded-full bg-card border border-border shadow hover:text-primary transition-colors">
                <Heart className="h-5 w-5" />
              </button>
              {/* Badges */}
              <div className="absolute top-4 left-4 flex flex-col gap-1">
                {product.condition === "used" && (
                  <span className="bg-badge-used text-warning-foreground text-xs font-bold uppercase px-2.5 py-1 rounded-sm">Pre-Owned</span>
                )}
                {discount > 0 && (
                  <span className="bg-discount text-success-foreground text-xs font-bold px-2.5 py-1 rounded-sm">{discount}% Off</span>
                )}
              </div>
            </div>

            {/* Info */}
            <div>
              <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">{product.brand}</p>
              <h1 className="mt-1 text-2xl md:text-3xl font-extrabold leading-tight">{product.name}</h1>

              {/* Rating placeholder */}
              <div className="mt-2 flex items-center gap-1">
                {[1, 2, 3, 4].map((s) => (
                  <Star key={s} className="h-4 w-4 fill-warning text-warning" />
                ))}
                <Star className="h-4 w-4 text-muted-foreground" />
                <span className="text-xs text-muted-foreground ml-1">(124 reviews)</span>
              </div>

              {product.usedGrade && (
                <span className="mt-2 inline-block text-xs bg-muted px-3 py-1 rounded-sm capitalize font-medium">
                  Condition: {product.usedGrade}
                </span>
              )}

              {/* Price */}
              <div className="mt-4 p-4 bg-muted/50 rounded-lg">
                <div className="flex items-baseline gap-3">
                  <span className="text-3xl font-extrabold text-price">{formatPrice(product.price)}</span>
                  {product.originalPrice && (
                    <>
                      <span className="text-base text-mrp line-through">MRP {formatPrice(product.originalPrice)}</span>
                      <span className="text-sm font-bold text-discount">{discount}% Off</span>
                    </>
                  )}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">Inclusive of all taxes</p>
                <p className="mt-2 text-sm text-emi font-medium">
                  <Zap className="h-3.5 w-3.5 inline mr-1" />
                  EMI from {formatPrice(emiPrice)}/month
                </p>
              </div>

              {/* Description */}
              <p className="mt-4 text-sm text-muted-foreground leading-relaxed">{product.description}</p>

              {/* Specs */}
              <div className="mt-6">
                <h3 className="text-sm font-bold mb-3">Specifications</h3>
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(product.specs).map(([key, val]) => (
                    <div key={key} className="flex justify-between items-center py-2 px-3 bg-muted/30 rounded text-sm">
                      <span className="text-muted-foreground capitalize text-xs">{key}</span>
                      <span className="font-medium text-xs">{val}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => addToCart(product)}
                  disabled={product.stock === 0}
                  className="flex-1 flex items-center justify-center gap-2 rounded bg-primary py-3 font-bold text-primary-foreground hover:opacity-90 transition-opacity disabled:opacity-50"
                >
                  <ShoppingCart className="h-5 w-5" />
                  {product.stock > 0 ? "Add to Cart" : "Out of Stock"}
                </button>
                <button className="flex-1 rounded border-2 border-primary py-3 font-bold text-primary hover:bg-primary/5 transition-colors">
                  Buy Now
                </button>
              </div>

              <p className="mt-2 text-xs text-muted-foreground text-center">
                {product.stock > 0 ? `${product.stock} units available` : "Currently unavailable"}
              </p>

              {/* Trust */}
              <div className="mt-6 grid grid-cols-3 gap-3 border-t border-border pt-4">
                {[
                  { icon: Shield, label: "1 Year Warranty" },
                  { icon: Truck, label: "Free Delivery" },
                  { icon: RotateCcw, label: "7 Day Returns" },
                ].map(({ icon: Icon, label }) => (
                  <div key={label} className="flex flex-col items-center gap-1 text-center">
                    <Icon className="h-5 w-5 text-primary" />
                    <span className="text-[10px] font-medium text-muted-foreground">{label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Related */}
        {related.length > 0 && (
          <section className="mt-8 mb-12">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold">More from {product.brand}</h2>
              <Link to={`/products?brand=${product.brand}`} className="text-sm text-primary font-semibold hover:underline flex items-center gap-0.5">
                View All <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {related.map((p, i) => (
                <ProductCard key={p.id} product={p} index={i} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
