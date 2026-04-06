import { useState, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import ProductCard from "@/components/ProductCard";
import { Condition } from "@/types/product";
import { SlidersHorizontal, X, ChevronRight, Home } from "lucide-react";
import { Link } from "react-router-dom";
import { useAdmin } from "@/context/AdminContext";

export default function Products() {
  const { products } = useAdmin();
  const [searchParams] = useSearchParams();
  const initialCondition = searchParams.get("condition") as Condition | null;
  const initialBrand = searchParams.get("brand");
  const searchQuery = searchParams.get("search") || "";

  const [conditionFilter, setConditionFilter] = useState<Condition | "all">(initialCondition || "all");
  const [brandFilter, setBrandFilter] = useState<string>(initialBrand || "all");
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 200000]);
  const [sortBy, setSortBy] = useState<string>("relevance");
  const [showFilters, setShowFilters] = useState(false);
  const brands = useMemo(() => [...new Set(products.map((p) => p.brand))], [products]);

  const filtered = useMemo(() => {
    let result = products.filter((p) => {
      if (conditionFilter !== "all" && p.condition !== conditionFilter) return false;
      if (brandFilter !== "all" && p.brand !== brandFilter) return false;
      if (p.price < priceRange[0] || p.price > priceRange[1]) return false;
      if (searchQuery && !p.name.toLowerCase().includes(searchQuery.toLowerCase()) && !p.brand.toLowerCase().includes(searchQuery.toLowerCase())) return false;
      return true;
    });

    if (sortBy === "price-low") result.sort((a, b) => a.price - b.price);
    if (sortBy === "price-high") result.sort((a, b) => b.price - a.price);
    if (sortBy === "discount") result.sort((a, b) => {
      const dA = a.originalPrice ? (a.originalPrice - a.price) / a.originalPrice : 0;
      const dB = b.originalPrice ? (b.originalPrice - b.price) / b.originalPrice : 0;
      return dB - dA;
    });

    return result;
  }, [conditionFilter, brandFilter, priceRange, searchQuery, sortBy]);

  const activeFilters = (conditionFilter !== "all" ? 1 : 0) + (brandFilter !== "all" ? 1 : 0) + (priceRange[1] < 200000 ? 1 : 0);

  return (
    <div className="min-h-screen bg-background">
      <div className="container py-4">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1 text-xs text-muted-foreground mb-4">
          <Link to="/" className="flex items-center gap-1 hover:text-primary transition-colors">
            <Home className="h-3 w-3" /> Home
          </Link>
          <ChevronRight className="h-3 w-3" />
          <span className="text-foreground font-medium">Mobiles</span>
          {brandFilter !== "all" && (
            <>
              <ChevronRight className="h-3 w-3" />
              <span className="text-foreground font-medium">{brandFilter}</span>
            </>
          )}
        </nav>

        {/* Title & Sort bar */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-xl font-bold">
              {searchQuery ? `Results for "${searchQuery}"` : brandFilter !== "all" ? `${brandFilter} Mobiles` : conditionFilter === "new" ? "New Mobiles" : conditionFilter === "used" ? "Pre-Owned Mobiles" : "All Mobiles"}
            </h1>
            <p className="text-xs text-muted-foreground mt-0.5">{filtered.length} products found</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-1.5 rounded border border-border px-3 py-1.5 text-xs font-medium hover:bg-muted transition-colors md:hidden"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Filters {activeFilters > 0 && `(${activeFilters})`}
            </button>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded border border-border bg-card px-3 py-1.5 text-xs outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="relevance">Sort: Relevance</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="discount">Discount</option>
            </select>
          </div>
        </div>

        <div className="flex gap-6">
          {/* Sidebar Filters */}
          <aside className={`${showFilters ? "fixed inset-0 z-50 bg-card p-5 overflow-y-auto" : "hidden"} md:block md:static md:w-52 shrink-0`}>
            <div className="flex items-center justify-between md:hidden mb-4">
              <h2 className="font-bold">Filters</h2>
              <button onClick={() => setShowFilters(false)}><X className="h-5 w-5" /></button>
            </div>

            {/* Condition */}
            <div className="mb-5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">Condition</h3>
              <div className="space-y-1">
                {([["all", "All"], ["new", "New"], ["used", "Pre-Owned"]] as const).map(([val, label]) => (
                  <label key={val} className="flex items-center gap-2 text-sm cursor-pointer hover:text-primary transition-colors">
                    <input
                      type="radio"
                      name="condition"
                      checked={conditionFilter === val}
                      onChange={() => setConditionFilter(val)}
                      className="accent-primary"
                    />
                    {label}
                  </label>
                ))}
              </div>
            </div>

            {/* Brand */}
            <div className="mb-5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">Brand</h3>
              <div className="space-y-1">
                <label className="flex items-center gap-2 text-sm cursor-pointer hover:text-primary transition-colors">
                  <input
                    type="radio"
                    name="brand"
                    checked={brandFilter === "all"}
                    onChange={() => setBrandFilter("all")}
                    className="accent-primary"
                  />
                  All Brands
                </label>
                {brands.map((b) => (
                  <label key={b} className="flex items-center gap-2 text-sm cursor-pointer hover:text-primary transition-colors">
                    <input
                      type="radio"
                      name="brand"
                      checked={brandFilter === b}
                      onChange={() => setBrandFilter(b)}
                      className="accent-primary"
                    />
                    {b}
                  </label>
                ))}
              </div>
            </div>

            {/* Price */}
            <div className="mb-5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">Price Range</h3>
              <input
                type="range"
                min={0}
                max={200000}
                step={5000}
                value={priceRange[1]}
                onChange={(e) => setPriceRange([0, Number(e.target.value)])}
                className="w-full accent-primary"
              />
              <p className="text-xs text-muted-foreground mt-1">Up to ₹{priceRange[1].toLocaleString("en-IN")}</p>
            </div>

            {activeFilters > 0 && (
              <button
                onClick={() => { setConditionFilter("all"); setBrandFilter("all"); setPriceRange([0, 200000]); }}
                className="text-xs text-primary font-semibold hover:underline"
              >
                Clear All Filters
              </button>
            )}

            <button onClick={() => setShowFilters(false)} className="mt-4 w-full rounded bg-primary py-2 text-sm font-semibold text-primary-foreground md:hidden">
              Show {filtered.length} Results
            </button>
          </aside>

          {/* Grid */}
          <div className="flex-1">
            {filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <p className="text-lg font-bold">No phones found</p>
                <p className="text-sm text-muted-foreground mt-1">Try adjusting your filters</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {filtered.map((p, i) => (
                  <ProductCard key={p.id} product={p} index={i} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
