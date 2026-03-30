import { Product } from "@/types/product";
import { Link } from "react-router-dom";
import { useCart } from "@/context/CartContext";
import { ShoppingCart, Heart } from "lucide-react";

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(price);
}

export default function ProductCard({ product }: { product: Product; index?: number }) {
  const { addToCart } = useCart();

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  const emiPrice = Math.round(product.price / 12);

  return (
    <div className="group relative bg-card rounded-lg border border-border hover:shadow-lg transition-shadow duration-200">
      {/* Wishlist */}
      <button className="absolute top-3 right-3 z-10 h-8 w-8 flex items-center justify-center rounded-full bg-card border border-border shadow-sm hover:text-primary transition-colors">
        <Heart className="h-4 w-4" />
      </button>

      {/* Badges */}
      <div className="absolute top-3 left-3 z-10 flex flex-col gap-1">
        {product.condition === "used" && (
          <span className="inline-block bg-badge-used text-warning-foreground text-[10px] font-bold uppercase px-2 py-0.5 rounded-sm">
            Pre-Owned
          </span>
        )}
        {discount > 0 && (
          <span className="inline-block bg-discount text-success-foreground text-[10px] font-bold px-2 py-0.5 rounded-sm">
            {discount}% Off
          </span>
        )}
      </div>

      {/* Image */}
      <Link to={`/product/${product.id}`} className="block p-4 pb-2">
        <div className="aspect-square flex items-center justify-center">
          <img
            src={product.image}
            alt={product.name}
            className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
          />
        </div>
      </Link>

      {/* Details */}
      <div className="px-4 pb-4">
        <p className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider">{product.brand}</p>
        <Link to={`/product/${product.id}`}>
          <h3 className="mt-0.5 text-sm font-semibold leading-snug line-clamp-2 hover:text-primary transition-colors min-h-[2.5rem]">
            {product.name}
          </h3>
        </Link>

        {product.usedGrade && (
          <span className="mt-1 inline-block text-[10px] bg-muted px-2 py-0.5 rounded-sm capitalize font-medium">
            Condition: {product.usedGrade}
          </span>
        )}

        {/* Price */}
        <div className="mt-2">
          <span className="text-lg font-extrabold text-price">{formatPrice(product.price)}</span>
          {product.originalPrice && (
            <span className="ml-2 text-sm text-mrp line-through">{formatPrice(product.originalPrice)}</span>
          )}
        </div>

        {/* EMI */}
        <p className="mt-1 text-[11px] text-emi font-medium">
          EMI from {formatPrice(emiPrice)}/mo
        </p>

        {/* Delivery */}
        <p className="mt-1 text-[11px] text-success font-medium">Free Delivery</p>

        {/* Add to Cart */}
        <button
          onClick={() => addToCart(product)}
          disabled={product.stock === 0}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded bg-primary py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          <ShoppingCart className="h-4 w-4" />
          {product.stock > 0 ? "Add to Cart" : "Out of Stock"}
        </button>
      </div>
    </div>
  );
}
