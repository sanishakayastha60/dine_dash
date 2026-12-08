import { CartProvider } from "@/context/CardContext";
import NavbarWrapper from "../components/NavbarWrapper";
import { Suspense } from "react";
export default function UserLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <CartProvider>
      <div className="min-h-screen flex flex-col">
        <Suspense fallback={<div className="h-20 w-full bg-white" />}>
          <NavbarWrapper />
        </Suspense>
        <main className="flex-1 min-h-0">{children}</main>{" "}
      </div>
    </CartProvider>
  );
}
