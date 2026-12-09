"use client";

import { useState } from "react";
import { getSession, signIn } from "next-auth/react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const searchParams = useSearchParams();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const result = await signIn("credentials", {
        identifier,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError("Invalid email/phone or password");
        return;
      }

      if (result?.ok) {
        const session = await getSession();
        switch (session?.user?.role) {
          case "USER":
            const callbackUrl = searchParams.get("callbackUrl");

            // Only allow internal checkout redirects.
            const destination =
              callbackUrl &&
              callbackUrl.startsWith("/checkout?") &&
              !callbackUrl.startsWith("//")
                ? callbackUrl
                : "/";

            router.replace(destination);
            break;
          case "BUSINESS":
            router.replace("/business");

            break;

          case "SUPERADMIN":
            router.replace("/admin/dashboard");
            break;

          default:
            router.replace("/login");
        }
      }
    } catch {
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md  bg-white p-8 shadow-md">
        <h1 className="text-2xl font-bold text-center text-gray-900">
          Welcome Back
        </h1>

        <p className="text-center text-gray-500">Sign in to your account</p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          <div className="relative w-full">
            <input
              type="text"
              id="identifier"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder=" "
              className="peer w-full border border-gray-300 p-3 pt-5 outline-none focus:border-[#788653] focus:ring-1 focus:ring-[#788653]"
            />

            <label
              htmlFor="identifier"
              className="absolute left-3 top-1/2 -translate-y-1/2 cursor-text text-gray-500 transition-all duration-200    peer-focus:-top-2 peer-focus:left-2 peer-focus:bg-white peer-focus:px-1 peer-focus:text-xs peer-focus:text-black peer-[:not(:placeholder-shown)]:-top-2 peer-[:not(:placeholder-shown)]:left-2 peer-[:not :placeholder-shown)]:bg-white peer-[:not(:placeholder-shown)]:px-1 peer-[:not(:placeholder-shown)]:text-xs"
            >
              Email or Phone Number
            </label>
          </div>

          <div className="relative w-full">
            <input
              type="password"
              id="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder=" "
              className="peer w-full border border-gray-300 p-3 pt-5 outline-none focus:border-[#788653] focus:ring-1 focus:ring-[#788653]"
            />

            <label
              htmlFor="password"
              className="absolute left-3 top-1/2 -translate-y-1/2  cursor-text text-gray-500 transition-all duration-200
    peer-focus:-top-2 peer-focus:left-2 peer-focus:bg-white peer-focus:px-1 peer-focus:text-xs peer-focus:text-black
    peer-[:not(:placeholder-shown)]:-top-2 peer-[:not(:placeholder-shown)]:left-2 peer-[:not(:placeholder-shown)]:bg-white peer-[:not(:placeholder-shown)]:px-1 peer-[:not(:placeholder-shown)]:text-xs"
            >
              Password
            </label>
          </div>
          {/* 
          <input
            type="text"
            placeholder="Email or Phone Number"
            required
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            className="w-full  border p-3 outline-none focus:ring-2 focus:ring-black"
          />

          <input
            type="password"
            placeholder="Password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full  border p-3 outline-none focus:ring-2 focus:ring-black"
          /> */}

          {error && <p className="text-sm text-red-500">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full  bg-[#788653] px-8 py-4 text-white whitespace-nowrap md:text-xl font-semibold shadow-lg hover:bg-[#292D23] hover:shadow-2xl transition-colors tracking-widest disabled:opacity-50"
          >
            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-600">
          Don't have an account?{" "}
          <Link
            href="/signup"
            className="font-semibold text-[#292D23] hover:underline"
          >
            Sign Up
          </Link>
        </p>
      </div>
    </div>
  );
}
