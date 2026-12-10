"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function BusinessLoginPage() {
  const router = useRouter();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const result = await signIn("business-credentials", {
        identifier,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError("Invalid business email/phone or password");
        return;
      }

      if (result?.ok) {
        router.push("/business");
        router.refresh();
      }
    } catch {
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  };
  const inputClass =
    "peer w-full border border-gray-300 bg-white p-3 pt-5 outline-none transition focus:border-[#788653] focus:ring-1 focus:ring-[#788653]";

  const labelClass =
    "absolute left-3 top-1/2 -translate-y-1/2 cursor-text text-gray-500 transition-all duration-200 peer-focus:-top-2 peer-focus:left-2 peer-focus:bg-white peer-focus:px-1 peer-focus:text-xs peer-focus:text-[#788653] peer-[:not(:placeholder-shown)]:-top-2 peer-[:not(:placeholder-shown)]:left-2 peer-[:not(:placeholder-shown)]:bg-white peer-[:not(:placeholder-shown)]:px-1 peer-[:not(:placeholder-shown)]:text-xs";

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FAFAF8] px-4 py-10">
      <div className="w-full max-w-md bg-white p-8 shadow-md border border-[#E8E9E3]">
        <h1 className="text-2xl font-bold text-[#292D23] text-center">
          Business Login
        </h1>

        <p className="mt-2 text-center text-gray-500">
          Sign in to manage your business
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          {/* Email or Phone */}
          <div className="relative w-full">
            <input
              type="text"
              id="identifier"
              placeholder=" "
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              required
              className={inputClass}
            />

            <label htmlFor="identifier" className={labelClass}>
              Email or Phone Number
            </label>
          </div>

          {/* Password */}
          <div className="relative w-full">
            <input
              type="password"
              id="password"
              placeholder=" "
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className={inputClass}
            />

            <label htmlFor="password" className={labelClass}>
              Password
            </label>
          </div>

          {error && <p className="text-sm text-red-500 text-center">{error}</p>}

          {/* Login Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#788653] px-8 py-4 text-white whitespace-nowrap md:text-xl font-semibold shadow-lg hover:bg-[#292D23] hover:shadow-2xl transition-colors tracking-widest disabled:opacity-50"
          >
            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-600">
          Don't have a business account?{" "}
          <Link
            href="/business/signup"
            className="font-semibold text-[#788653] hover:underline"
          >
            Register Business
          </Link>
        </p>
      </div>
    </div>
  );
}
