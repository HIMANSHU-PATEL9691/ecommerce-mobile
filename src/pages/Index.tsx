import { Link } from "react-router-dom";
import { ArrowRight, Zap, ChevronRight } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import { useAdmin } from "@/context/AdminContext";

const brandLogos: Record<string, string> = {
  Apple: "🍎",
  Samsung: "📱",
  OnePlus: "🔴",
  Google: "🔍",
  Xiaomi: "🟠",
  Nothing: "⚫",
};

export default function Home() {
  const { products } = useAdmin();
  const featuredImage =
    products[0]?.image ||
    "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&h=600&fit=crop";
  const brands = [...new Set(products.map((p) => p.brand))];
  const newPhones = products.filter((p) => p.condition === "new").slice(0, 4);
  const usedPhones = products.filter((p) => p.condition === "used").slice(0, 4);
  const topDeals = products
    .filter((p) => p.originalPrice)
    .sort((a, b) => {
      const discA = a.originalPrice ? (a.originalPrice - a.price) / a.originalPrice : 0;
      const discB = b.originalPrice ? (b.originalPrice - b.price) / b.originalPrice : 0;
      return discB - discA;
    })
    .slice(0, 4);

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Banner */}
      <section className="bg-gradient-to-r from-primary to-primary/80">
        <div className="container py-8 md:py-12">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="text-primary-foreground">
              <div className="flex items-center gap-2 mb-2">
                <Zap className="h-5 w-5" />
                <span className="text-sm font-semibold uppercase tracking-wider opacity-90">Flash Sale</span>
              </div>
              <h1 className="text-3xl md:text-5xl font-extrabold leading-tight">
                Up to 40% Off<br />on Smartphones
              </h1>
              <p className="mt-3 text-sm opacity-80 max-w-md">
                Shop the latest new & certified pre-owned mobiles. Best prices guaranteed with easy EMI options.
              </p>
              <div className="mt-6 flex gap-3">
                <Link
                  to="/products?condition=new"
                  className="bg-card text-foreground px-6 py-2.5 rounded text-sm font-bold hover:bg-muted transition-colors"
                >
                  Shop New
                </Link>
                <Link
                  to="/products?condition=used"
                  className="border border-primary-foreground/30 text-primary-foreground px-6 py-2.5 rounded text-sm font-bold hover:bg-primary-foreground/10 transition-colors"
                >
                  Shop Pre-Owned
                </Link>
              </div>
            </div>
            <div className="hidden md:block">
              <img
                src={featuredImage}
                alt="Featured phone"
                className="w-64 h-64 object-cover rounded-xl shadow-2xl"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Shop by Brand */}
      <section className="container py-8">
        <h2 className="text-lg font-bold mb-4">Shop by Brand</h2>
        <div className="flex gap-4 overflow-x-auto pb-2">
          {brands.map((brand) => (
            <Link
              key={brand}
              to={`/products?brand=${brand}`}
              className="shrink-0 flex flex-col items-center gap-2 group"
            >
              <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-card border-2 border-border flex items-center justify-center text-2xl group-hover:border-primary transition-colors shadow-sm">
                {brandLogos[brand] || "📱"}
              </div>
              <span className="text-xs font-medium text-foreground group-hover:text-primary transition-colors">
                {brand}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Top Deals */}
      {topDeals.length > 0 && (
        <section className="container py-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-primary" />
              <h2 className="text-lg font-bold">Top Deals</h2>
            </div>
            <Link to="/products" className="text-sm text-primary font-semibold hover:underline flex items-center gap-0.5">
              View All <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {topDeals.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
        </section>
      )}

      {/* New Mobiles */}
      <section className="container py-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold">New Mobiles</h2>
          <Link to="/products?condition=new" className="text-sm text-primary font-semibold hover:underline flex items-center gap-0.5">
            View All <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {newPhones.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </div>
      </section>

      {/* Pre-Owned */}
      <section className="container py-6 pb-12">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold">Certified Pre-Owned</h2>
          <Link to="/products?condition=used" className="text-sm text-primary font-semibold hover:underline flex items-center gap-0.5">
            View All <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {usedPhones.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-topbar text-topbar-foreground py-8">
        <div className="container">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-sm">
            <div>
              <h4 className="font-bold mb-3">MobiMart</h4>
              <p className="text-xs opacity-60 leading-relaxed">Your trusted destination for new & pre-owned smartphones at the best prices.</p>
            </div>
            <div>
              <h4 className="font-bold mb-3">Quick Links</h4>
              <div className="space-y-1.5">
                <Link to="/products" className="block text-xs opacity-60 hover:opacity-100 transition-opacity">All Phones</Link>
                <Link to="/products?condition=new" className="block text-xs opacity-60 hover:opacity-100 transition-opacity">New Phones</Link>
                <Link to="/products?condition=used" className="block text-xs opacity-60 hover:opacity-100 transition-opacity">Pre-Owned</Link>
              </div>
            </div>
            <div>
              <h4 className="font-bold mb-3">Support</h4>
              <div className="space-y-1.5">
                <span className="block text-xs opacity-60">Contact Us</span>
                <span className="block text-xs opacity-60">FAQs</span>
                <span className="block text-xs opacity-60">Returns</span>
              </div>
            </div>
            <div>
              <h4 className="font-bold mb-3">Policies</h4>
              <div className="space-y-1.5">
                <span className="block text-xs opacity-60">Privacy Policy</span>
                <span className="block text-xs opacity-60">Terms & Conditions</span>
                <span className="block text-xs opacity-60">Shipping Policy</span>
              </div>
            </div>
          </div>
          <div className="mt-8 pt-4 border-t border-topbar-foreground/10 text-center text-xs opacity-40">
            © 2026 MobiMart. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
