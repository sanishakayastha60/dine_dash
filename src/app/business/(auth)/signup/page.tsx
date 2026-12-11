"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { getSession, signIn } from "next-auth/react";

const initialForm = {
  ownerName: "",
  email: "",
  phone: "",
  password: "",
  confirmPassword: "",
};

export default function BusinessSignupPage() {
  const router = useRouter();

  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (form.password.length < 8) {
      setError("Password must be at least 8 characters long");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/business-signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ownerName: form.ownerName,
          email: form.email,
          phone: form.phone,
          password: form.password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Registration failed");
        return;
      }

      const result = await signIn("business-credentials", {
        identifier: form.phone.trim(),
        password: form.password,
        redirect: false,
      });

      console.log("SIGN IN RESULT:", result);

      if (!result || result.error || !result.ok) {
        setError(
          "Account created, but automatic login failed. Please log in manually.",
        );
        return;
      }

      const session = await getSession();

      console.log("BUSINESS SESSION:", session);

      if (!session?.user) {
        setError("Login succeeded but session could not be retrieved.");
        return;
      }

      if (session.user.role !== "BUSINESS") {
        setError("Business account role was not detected.");
        return;
      }

      if (session.user.isVerified) {
        router.replace("/business");
      } else {
        router.replace("/business/verification-pending");
      }

      router.refresh();
    } catch {
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "peer w-full border border-gray-300 bg-white p-3 pt-5 outline-none transition focus:border-[#788653] focus:ring-1 focus:ring-[#788653]";

  const labelClass =
    "absolute left-3 top-1/2 -translate-y-1/2 cursor-text text-gray-500 transition-all duration-200 peer-focus:-top-2 peer-focus:left-2 peer-focus:bg-white peer-focus:px-1 peer-focus:text-xs peer-focus:text-black peer-focus:font-bold peer-[:not(:placeholder-shown)]:-top-2 peer-[:not(:placeholder-shown)]:left-2 peer-[:not(:placeholder-shown)]:bg-white peer-[:not(:placeholder-shown)]:px-1 peer-[:not(:placeholder-shown)]:text-xs";

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FAFAF8] px-4 py-10">
      <div className="w-full max-w-md bg-white p-8 shadow-md border border-[#E8E9E3]">
        <h1 className="text-2xl font-bold text-[#292D23] text-center">
          Register Your Business
        </h1>

        <p className="mt-2 text-center text-gray-500">
          Create your business account
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          <h2 className="font-semibold text-lg text-[#292D23]">
            Owner Information
          </h2>

          {/* Owner Name */}
          <div className="relative w-full">
            <input
              type="text"
              id="ownerName"
              name="ownerName"
              placeholder=" "
              value={form.ownerName}
              onChange={handleChange}
              required
              className={inputClass}
            />

            <label htmlFor="ownerName" className={labelClass}>
              Owner Name
            </label>
          </div>

          {/* Email */}
          <div className="relative w-full">
            <input
              type="email"
              id="email"
              name="email"
              placeholder=" "
              value={form.email}
              onChange={handleChange}
              className={inputClass}
            />

            <label htmlFor="email" className={labelClass}>
              Email Address (Optional)
            </label>
          </div>

          {/* Phone */}
          <div className="relative w-full">
            <input
              type="tel"
              id="phone"
              name="phone"
              placeholder=" "
              value={form.phone}
              onChange={handleChange}
              required
              className={inputClass}
            />

            <label htmlFor="phone" className={labelClass}>
              Phone Number
            </label>
          </div>

          {/* Password */}
          <div className="relative w-full">
            <input
              type="password"
              id="password"
              name="password"
              placeholder=" "
              value={form.password}
              onChange={handleChange}
              minLength={8}
              required
              className={inputClass}
            />

            <label htmlFor="password" className={labelClass}>
              Password (Minimum 8 Characters)
            </label>
          </div>
          {/* Confirm Password */}
          <div className="relative w-full">
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              placeholder=" "
              value={form.confirmPassword}
              onChange={handleChange}
              minLength={8}
              required
              className={inputClass}
            />

            <label htmlFor="confirmPassword" className={labelClass}>
              Confirm Password
            </label>
          </div>

          {error && <p className="text-sm text-red-500 text-center">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#788653] px-8 py-4 text-white whitespace-nowrap md:text-xl font-semibold shadow-lg hover:bg-[#292D23] hover:shadow-2xl transition-colors tracking-widest disabled:opacity-50"
          >
            {loading ? "Registering..." : "Register Business"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-600">
          Already have a business account?{" "}
          <Link
            href="/business/login"
            className="font-semibold text-[#788653] hover:underline"
          >
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
