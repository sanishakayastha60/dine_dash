import Link from "next/link";
import { Mail, Phone } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-[#292D23] px-6 pb-6 pt-12 text-white md:px-10 md:pt-16">
      <div className="mx-auto grid grid-cols-1 gap-10 pb-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link href="/" className="inline-block">
            <h2 className="font-[var(--font-syne)] text-2xl font-extrabold tracking-tight">
              Dine<span className="text-[#A5B77D]">_</span>Dash
            </h2>
          </Link>

          <p className="mt-3 max-w-xs text-sm leading-6 text-gray-300">
            Food at your service. Discover delicious meals and enjoy convenient
            food ordering with DineDash.
          </p>
        </div>
        {/* EXPLORE */}
        <div>
          <h4 className="mb-5 text-sm font-extrabold uppercase tracking-widest text-[#A5B77D]">
            Explore
          </h4>

          <div className="flex flex-col gap-3 text-sm text-gray-300">
            <Link
              href="/allBusiness"
              className="transition-colors hover:text-[#A5B77D]"
            >
              Business
            </Link>

            <Link
              href="/allFoodItem"
              className="transition-colors hover:text-[#A5B77D]"
            >
              All Food Items
            </Link>
          </div>
        </div>
        <div>
          <h4 className="mb-5 text-sm font-extrabold uppercase tracking-widest text-[#A5B77D]">
            Business
          </h4>

          <div className="flex flex-col gap-3 text-sm text-gray-300">
            <Link
              href="/business/signup"
              className="transition-colors hover:text-[#A5B77D]"
            >
              Register Your Business
            </Link>

            <Link
              href="/business/login"
              className="transition-colors hover:text-[#A5B77D]"
            >
              Business Dashboard
            </Link>
          </div>
        </div>
        <div>
          <h4 className="mb-5 text-sm font-extrabold uppercase tracking-widest text-[#A5B77D]">
            Contact Us
          </h4>

          <div className="flex flex-col gap-4 text-sm text-gray-300">
            <a
              href="mailto:dinedash@gmail.com"
              className="flex items-center gap-2 transition-colors hover:text-[#A5B77D]"
            >
              <Mail size={18} className="text-[#A5B77D]" />
              dinedash@gmail.com
            </a>

            <a
              href="tel:+9779808402565"
              className="flex items-center gap-2 transition-colors hover:text-[#A5B77D]"
            >
              <Phone size={18} className="text-[#A5B77D]" />
              +9779808402565
            </a>
          </div>
        </div>
      </div>

      {/* BOTTOM FOOTER */}
      <div className="mx-auto border-t border-white/15 pt-6">
        <div className="flex flex-col items-center justify-between gap-4 text-center md:flex-row md:text-left">
          <p className="text-xs text-gray-400">
            &copy; 2026 DineDash. All Rights Reserved.
          </p>

          <div className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-xs text-gray-400">
            <Link
              href="/privacy-policy"
              className="transition-colors hover:text-[#A5B77D]"
            >
              Privacy Policy
            </Link>

            <Link
              href="/terms"
              className="transition-colors hover:text-[#A5B77D]"
            >
              Terms of Service
            </Link>

            <Link
              href="/refund-policy"
              className="transition-colors hover:text-[#A5B77D]"
            >
              Refund Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
