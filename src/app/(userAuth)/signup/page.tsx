"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";

export default function SignupPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (form.password.length < 8) {
      setError("Password must be at least 8 characters long");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    setLoading(true);

    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          phone: form.phone,
          password: form.password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Signup failed");
        return;
      }
      const loginResult = await signIn("credentials", {
        identifier: form.email,
        password: form.password,
        redirect: false,
      });

      if (loginResult?.error) {
        setError(
          "Account created, but automatic login failed. Please sign in.",
        );
        return;
      }

      router.push("/");
      router.refresh();
    } catch {
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-10">
      <div className="w-full max-w-md rounded-xl bg-white p-8 shadow-md">
        <h1 className="text-2xl font-bold text-gray-900 text-center">
          Create Account
        </h1>

        <p className="mt-2 text-center text-gray-500">Sign up to get started</p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          <div className="relative w-full">
            <input
              type="text"
              id="name"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder=" "
              className="peer w-full border border-gray-300 p-3 pt-5 outline-none focus:border-[#788653] focus:ring-1 focus:ring-[#788653]"
            />

            <label
              htmlFor="name"
              className="absolute left-3 top-1/2 -translate-y-1/2 cursor-text text-gray-500 transition-all duration-200 peer-focus:-top-2 peer-focus:left-2 peer-focus:bg-white peer-focus:px-1 peer-focus:text-xs peer-focus:text-black peer-[:not(:placeholder-shown)]:-top-2 peer-[:not(:placeholder-shown)]:left-2 peer-[:not(:placeholder-shown)]:bg-white peer-[:not(:placeholder-shown)]:px-1 peer-[:not(:placeholder-shown)]:text-xs"
            >
              Full Name
            </label>
          </div>
          <div className="relative w-full">
            <input
              type="email"
              id="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder=" "
              className="peer w-full border border-gray-300 p-3 pt-5 outline-none focus:border-[#788653] focus:ring-1 focus:ring-[#788653]"
            />

            <label
              htmlFor="email"
              className="absolute left-3 top-1/2 -translate-y-1/2 cursor-text text-gray-500 transition-all duration-200 peer-focus:-top-2 peer-focus:left-2 peer-focus:bg-white peer-focus:px-1 peer-focus:text-xs peer-focus:text-black peer-[:not(:placeholder-shown)]:-top-2 peer-[:not(:placeholder-shown)]:left-2 peer-[:not(:placeholder-shown)]:bg-white peer-[:not(:placeholder-shown)]:px-1 peer-[:not(:placeholder-shown)]:text-xs"
            >
              Email Address
            </label>
          </div>
          <div className="relative w-full">
            <input
              type="tel"
              id="phone"
              placeholder=""
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="peer w-full border border-gray-300 p-3 pt-5 outline-none focus:border-[#788653] focus:ring-1 focus:ring-[#788653]"
            />

            <label
              htmlFor="phone"
              className="absolute left-3 top-1/2 -translate-y-1/2 cursor-text text-gray-500 transition-all duration-200 peer-focus:-top-2 peer-focus:left-2 peer-focus:bg-white peer-focus:px-1 peer-focus:text-xs peer-focus:text-black peer-[:not(:placeholder-shown)]:-top-2 peer-[:not(:placeholder-shown)]:left-2 peer-[:not(:placeholder-shown)]:bg-white peer-[:not(:placeholder-shown)]:px-1 peer-[:not(:placeholder-shown)]:text-xs"
            >
              Phone Number
            </label>
          </div>
          <div className="relative w-full">
            <input
              type="password"
              id="password"
              placeholder=""
              required
              minLength={8}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="peer w-full border border-gray-300 p-3 pt-5 outline-none focus:border-[#788653] focus:ring-1 focus:ring-[#788653]"
            />

            <label
              htmlFor="password"
              className="absolute left-3 top-1/2 -translate-y-1/2 cursor-text text-gray-500 transition-all duration-200 peer-focus:-top-2 peer-focus:left-2 peer-focus:bg-white peer-focus:px-1 peer-focus:text-xs peer-focus:text-black peer-[:not(:placeholder-shown)]:-top-2 peer-[:not(:placeholder-shown)]:left-2 peer-[:not(:placeholder-shown)]:bg-white peer-[:not(:placeholder-shown)]:px-1 peer-[:not(:placeholder-shown)]:text-xs"
            >
              Password
            </label>
          </div>
          <div className="relative w-full">
            <input
              type="password"
              id="confirmPassword"
              placeholder=" "
              required
              minLength={8}
              value={form.confirmPassword}
              onChange={(e) =>
                setForm({ ...form, confirmPassword: e.target.value })
              }
              className="peer w-full border border-gray-300 p-3 pt-5 outline-none focus:border-[#788653] focus:ring-1 focus:ring-[#788653]"
            />

            <label
              htmlFor="confirmPassword"
              className="absolute left-3 top-1/2 -translate-y-1/2 cursor-text text-gray-500 transition-all duration-200 peer-focus:-top-2 peer-focus:left-2 peer-focus:bg-white peer-focus:px-1 peer-focus:text-xs peer-focus:text-black peer-[:not(:placeholder-shown)]:-top-2 peer-[:not(:placeholder-shown)]:left-2 peer-[:not(:placeholder-shown)]:bg-white peer-[:not(:placeholder-shown)]:px-1 peer-[:not(:placeholder-shown)]:text-xs"
            >
              Confirm Password
            </label>
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full  bg-[#788653] px-8 py-4 text-white whitespace-nowrap md:text-xl font-semibold shadow-lg hover:bg-[#292D23] hover:shadow-2xl transition-colors tracking-widest disabled:opacity-50"
          >
            {loading ? "Creating Account..." : "Sign Up"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-600">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-[#788653] hover:underline"
          >
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
