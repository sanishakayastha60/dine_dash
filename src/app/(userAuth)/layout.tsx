import type { Metadata } from "next";
import "../globals.css";
import Link from "next/link";

export const metadata: Metadata = {
  title: "DineDash",
  description: "Food ordering made easy",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-screen">
      <header className="fixed top=0 left-0 z-50 w-full p-6 font-[var(--font-syne)]">
        <Link
          href="/"
          className="flex items-center pr-6 shrink-0 text-2xl tracking-tight"
        >
          <span className="font-light text-[#292D23]">Dine</span>
          <span className="font-medium text-[#788653] italic">Dash</span>
        </Link>
      </header>

      <main className="min-h-screen">{children}</main>
    </div>
  );
}
