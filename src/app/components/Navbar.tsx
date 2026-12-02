"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from "@mui/icons-material/Close";
import MenuIcon from "@mui/icons-material/Menu";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Explore Restaurants", href: "#restaurant" },
  { label: "Explore Food Items", href: "#fooditems" },
  { label: "My Orders", href: "/cart" },
  { label: "How It Works", href: "/how-it-works" },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener("pointerdown", handleClickOutside);

    return () => {
      document.removeEventListener("pointerdown", handleClickOutside);
    };
  }, []);

  const closeMenus = () => {
    setIsMenuOpen(false);
    setIsOpen(false);
  };

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-gray-100 bg-white shadow-sm backdrop-blur-md">
      <div className="mx-auto px-6">
        <div className="h-20 flex items-center justify-between ">
          <Link
            href="/"
            onClick={closeMenus}
            className="flex items-center pr-6 shrink-0 text-2xl tracking-tight"
          >
            <span className="font-light text-[#292D23]">Dine</span>
            <span className="font-medium text-[#788653] italic">Dash</span>
          </Link>

          <div
            ref={menuRef}
            className="hidden w-full md:flex items-center justify-end gap-6"
          >
            <div
              className={`flex items-center bg-[#F7F7F5] px-4 py-2 border border-black transition-all duration-600 ${
                isSearchFocused ? "flex-1" : "w-78"
              } hover:border-[#788653]`}
            >
              <SearchIcon
                sx={{
                  fontSize: 20,
                  color: isSearchFocused ? "#788653" : "#6b7280",
                  transition: "color 0.4s ease",
                  transform: isSearchFocused ? "scale(1.12)" : "scale(1)",
                  transitionProperty: "color, transform",
                  transitionDuration: "400ms",
                }}
              />
              <input
                type="search"
                placeholder="Search restaurants, food..."
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setIsSearchFocused(false)}
                className="bg-transparent outline-none px-2 w-78 text-sm text-gray-800 placeholder:text-gray-400"
              />
            </div>
            {/* Menu */}
            <div ref={menuRef} className="relative z-50">
              <button
                type="button"
                aria-expanded={isMenuOpen}
                aria-haspopup="true"
                className="group relative flex items-center text-[#292D23] hover:text-[#788653]"
                onClick={() => setIsMenuOpen((prev) => !prev)}
              >
                <span className="relative px-6 py-2.5 font-medium">
                  Menu
                  <svg
                    className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
                    viewBox="0 0 100 45"
                    preserveAspectRatio="none"
                  >
                    <rect
                      x="1"
                      y="1"
                      width="98"
                      height="43"
                      rx="0"
                      fill="none"
                      stroke="#788653"
                      strokeWidth="1.5"
                      pathLength="100"
                      strokeDasharray="100"
                      className={
                        isMenuOpen
                          ? ""
                          : "transition-all duration-700 ease-in-out group-hover:[stroke-dashoffset:0]"
                      }
                      strokeDashoffset={isMenuOpen ? "0" : "100"}
                    />
                  </svg>
                </span>
              </button>
              <div
                className={`fixed left-0 top-20 z-40 w-full origin-top transition-all duration-300 ease-out ${
                  isMenuOpen
                    ? "opacity-100 translate-y-0 visible"
                    : "opacity-0 -translate-y-2 invisible pointer-events-none"
                }`}
              >
                <div className="w-full px-6 py-4 bg-white">
                  <div className="mx-auto flex flex-col items-start gap-4">
                    {navLinks.map((link, index) => (
                      <Link
                        href={link.href}
                        key={index}
                        onClick={closeMenus}
                        className="group flex w-full items-center justify-between px-3 py-2 text-[#292D23] transition-all hover:bg-[#F4F5EF] hover:pl-4 hover:text-[#788653]"
                      >
                        {link.label}
                      </Link>
                    ))}
                    <div>
                      <Link
                        href="/login"
                        className="group relative inline-flex items-center justify-center overflow-hidden bg-[#788653] px-6 py-2.5 font-medium text-white"
                      >
                        <span className="absolute inset-0 -translate-x-full bg-[#4C5B35] transition-transform duration-500 ease-in-out group-hover:translate-x-0" />

                        <span className="relative z-10">
                          Register your Business
                        </span>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            {/* Sign In */}

            <Link
              href="/login"
              className="group relative inline-flex items-center justify-center overflow-hidden bg-[#788653] px-6 py-2.5 font-medium text-white"
            >
              <span className="absolute inset-0 -translate-x-full bg-[#4C5B35] transition-transform duration-500 ease-in-out group-hover:translate-x-0" />

              <span className="relative z-10">Sign In</span>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden text-gray-800"
            aria-label="Toggle navigation"
            aria-expanded={isOpen}
          >
            {isOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (
          <div className="md:hidden absolute w-full pb-5 space-y-4 bg-white left-0">
            <div className="flex items-center bg-gray-100 mx-4 px-4 py-3">
              <SearchIcon className="text-gray-500" />
              <input
                type="text"
                placeholder="Search Restaurants, Foods..."
                className="bg-transparent outline-none px-2 w-full text-gray-800 "
              />
            </div>

            <div className="block text-gray-700 px-4">
              {navLinks.map((link, index) => (
                <Link
                  href={link.href}
                  key={index}
                  onClick={closeMenus}
                  className="group flex w-full items-center justify-between px-3 py-2 text-[#292D23] transition-all hover:bg-[#F4F5EF] hover:pl-4 hover:text-[#788653] border-b"
                >
                  {link.label}
                </Link>
              ))}
            </div>

            <Link
              href="/signin"
              className="block text-center bg-[#788653] text-white py-3 mx-4"
            >
              Sign In
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
}
