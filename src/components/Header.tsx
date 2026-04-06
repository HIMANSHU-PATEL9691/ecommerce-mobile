import { Link, useNavigate } from "react-router-dom";
import { ShoppingCart, Search, User, Heart, MapPin, Phone } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useState } from "react";
import { useCustomerAuth } from "@/context/CustomerAuthContext";

const categories = [
  { label: "All Mobiles", path: "/products" },
  { label: "New Phones", path: "/products?condition=new" },
  { label: "Pre-Owned", path: "/products?condition=used" },
  { label: "Apple", path: "/products?brand=Apple" },
  { label: "Samsung", path: "/products?brand=Samsung" },
  { label: "OnePlus", path: "/products?brand=OnePlus" },
  { label: "Xiaomi", path: "/products?brand=Xiaomi" },
  { label: "Google", path: "/products?brand=Google" },
];

export default function Header() {
  const { totalItems } = useCart();
  const { customer, isAuthenticated } = useCustomerAuth();
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (search.trim()) {
      navigate(`/products?search=${encodeURIComponent(search.trim())}`);
      setSearch("");
    }
  };

  return (
    <header className="sticky top-0 z-50">
      <div className="bg-topbar text-topbar-foreground">
        <div className="container flex h-8 items-center justify-between text-xs">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1 opacity-80">
              <MapPin className="h-3 w-3" /> Find a Store
            </span>
            <span className="flex items-center gap-1 opacity-80">
              <Phone className="h-3 w-3" /> Contact Us
            </span>
          </div>
          <div className="flex items-center gap-4">
            <Link to={isAuthenticated ? "/profile" : "/login"} className="opacity-80 hover:opacity-100">Orders</Link>
            <span className="opacity-80">Wishlist</span>
          </div>
        </div>
      </div>

      <div className="bg-primary">
        <div className="container flex h-14 items-center gap-4">
          <Link to="/" className="shrink-0">
            <span className="text-xl font-extrabold text-primary-foreground tracking-tight">MobiMart</span>
          </Link>

          <form onSubmit={handleSearch} className="flex-1 max-w-xl mx-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Find your favourite mobile phone"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-sm bg-card text-foreground pl-10 pr-4 py-2 text-sm outline-none placeholder:text-muted-foreground"
              />
            </div>
          </form>

          <div className="flex items-center gap-1">
            <Link
              to="/cart"
              className="relative flex items-center gap-1.5 px-3 py-2 rounded text-primary-foreground hover:bg-primary-foreground/10 transition-colors text-sm"
            >
              <ShoppingCart className="h-5 w-5" />
              <span className="hidden sm:inline">Cart</span>
              {totalItems > 0 && (
                <span className="absolute -top-0.5 left-5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-warning px-1 text-[10px] font-bold text-warning-foreground">
                  {totalItems}
                </span>
              )}
            </Link>
            <button className="flex items-center gap-1.5 px-3 py-2 rounded text-primary-foreground hover:bg-primary-foreground/10 transition-colors text-sm">
              <Heart className="h-5 w-5" />
              <span className="hidden sm:inline">Wishlist</span>
            </button>
            <Link to={isAuthenticated ? "/profile" : "/login"} className="flex items-center gap-1.5 px-3 py-2 rounded text-primary-foreground hover:bg-primary-foreground/10 transition-colors text-sm">
              <User className="h-5 w-5" />
              <span className="hidden sm:inline">{isAuthenticated ? customer?.name?.split(" ")[0] || "Profile" : "Login"}</span>
            </Link>
            <Link to="/admin/login" className="flex items-center gap-1.5 px-3 py-2 rounded text-primary-foreground hover:bg-primary-foreground/10 transition-colors text-sm">
              <span className="hidden sm:inline">Admin</span>
            </Link>
          </div>
        </div>
      </div>

      <div className="bg-card border-b border-border shadow-sm overflow-x-auto">
        <div className="container flex items-center gap-0 h-10">
          {categories.map((cat) => (
            <Link
              key={cat.path}
              to={cat.path}
              className="shrink-0 px-4 h-full flex items-center text-sm font-medium text-foreground hover:text-primary hover:bg-muted transition-colors border-b-2 border-transparent hover:border-primary"
            >
              {cat.label}
            </Link>
          ))}
        </div>
      </div>
    </header>
  );
}
