import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCustomerAuth } from "@/context/CustomerAuthContext";
import { sellProduct } from "@/lib/api";

export default function SellProduct() {
  const navigate = useNavigate();
  const { isAuthenticated } = useCustomerAuth();

  const [name, setName] = useState("");
  const [brand, setBrand] = useState("");
  const [price, setPrice] = useState(0);
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [stock, setStock] = useState(1);
  const [storage, setStorage] = useState("128GB");
  const [ram, setRam] = useState("8GB");
  const [display, setDisplay] = useState("6.1\" OLED");
  const [battery, setBattery] = useState("4000 mAh");
  const [camera, setCamera] = useState("12MP");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login", { replace: true });
    }
  }, [isAuthenticated, navigate]);

  if (!isAuthenticated) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      await sellProduct({
        name,
        brand,
        price,
        description,
        image,
        stock,
        condition: "used",
        specs: { storage, ram, display, battery, camera },
      });
      navigate("/profile");
    } catch {
      setError("Unable to list product for sale.");
    }
  };

  return (
    <div className="container max-w-2xl py-10">
      <h1 className="text-2xl font-bold mb-4">Sell Your Mobile</h1>
      <form onSubmit={handleSubmit} className="space-y-3 rounded-lg border p-5">
        <input className="w-full rounded border px-3 py-2" placeholder="Product name" value={name} onChange={(e) => setName(e.target.value)} />
        <input className="w-full rounded border px-3 py-2" placeholder="Brand" value={brand} onChange={(e) => setBrand(e.target.value)} />
        <input className="w-full rounded border px-3 py-2" type="number" placeholder="Price" value={price || ""} onChange={(e) => setPrice(Number(e.target.value))} />
        <input className="w-full rounded border px-3 py-2" type="number" placeholder="Stock" value={stock || ""} onChange={(e) => setStock(Number(e.target.value))} />
        <input className="w-full rounded border px-3 py-2" placeholder="Image URL" value={image} onChange={(e) => setImage(e.target.value)} />
        <textarea className="w-full rounded border px-3 py-2 min-h-24" placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} />
        <div className="grid grid-cols-2 gap-2">
          <input className="w-full rounded border px-3 py-2" placeholder="Storage" value={storage} onChange={(e) => setStorage(e.target.value)} />
          <input className="w-full rounded border px-3 py-2" placeholder="RAM" value={ram} onChange={(e) => setRam(e.target.value)} />
          <input className="w-full rounded border px-3 py-2" placeholder="Display" value={display} onChange={(e) => setDisplay(e.target.value)} />
          <input className="w-full rounded border px-3 py-2" placeholder="Battery" value={battery} onChange={(e) => setBattery(e.target.value)} />
          <input className="w-full rounded border px-3 py-2 col-span-2" placeholder="Camera" value={camera} onChange={(e) => setCamera(e.target.value)} />
        </div>
        {error && <p className="text-sm text-destructive">{error}</p>}
        <button className="w-full rounded bg-primary py-2.5 text-primary-foreground font-semibold" type="submit">List Product for Sale</button>
      </form>
    </div>
  );
}
