import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCustomerAuth } from "@/context/CustomerAuthContext";

export default function CustomerRegister() {
  const { register } = useCustomerAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const ok = await register({ name, email, phone, password });
    if (!ok) {
      setError("Registration failed. Email may already exist.");
      return;
    }

    navigate("/profile");
  };

  return (
    <div className="container max-w-md py-12">
      <h1 className="text-2xl font-bold mb-4">Create Customer Account</h1>
      <form onSubmit={handleSubmit} className="space-y-3 rounded-lg border p-5">
        <input className="w-full rounded border px-3 py-2" placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} />
        <input className="w-full rounded border px-3 py-2" type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input className="w-full rounded border px-3 py-2" placeholder="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
        <input className="w-full rounded border px-3 py-2" type="password" placeholder="Password (min 6 chars)" value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <p className="text-sm text-destructive">{error}</p>}
        <button className="w-full rounded bg-primary py-2.5 text-primary-foreground font-semibold" type="submit">Register</button>
      </form>
      <p className="mt-3 text-sm text-muted-foreground">Already have account? <Link to="/login" className="text-primary">Login</Link></p>
    </div>
  );
}
