import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCustomerAuth } from "@/context/CustomerAuthContext";

export default function CustomerLogin() {
  const { login } = useCustomerAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const ok = await login({ email, password });
    if (!ok) {
      setError("Invalid email or password");
      return;
    }

    navigate("/profile");
  };

  return (
    <div className="container max-w-md py-12">
      <h1 className="text-2xl font-bold mb-4">Customer Login</h1>
      <form onSubmit={handleSubmit} className="space-y-3 rounded-lg border p-5">
        <input className="w-full rounded border px-3 py-2" type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input className="w-full rounded border px-3 py-2" type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <p className="text-sm text-destructive">{error}</p>}
        <button className="w-full rounded bg-primary py-2.5 text-primary-foreground font-semibold" type="submit">Login</button>
      </form>
      <p className="mt-3 text-sm text-muted-foreground">No account? <Link to="/register" className="text-primary">Register</Link></p>
    </div>
  );
}
