import { CartProvider } from "@/context/CartContext";
import NavbarWrapper from "../components/NavbarWrapper";
import { Suspense } from "react";
import Providers from "../providers";
import { connection } from "next/server";
async function DynamicUserContent({ children }: { children: React.ReactNode }) {
  await connection();
  return <Providers>{children}</Providers>;
}
export default function UserLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <CartProvider>
        <div className="min-h-screen flex flex-col">
          <Suspense fallback={<div className="h-20 w-full bg-white" />}>
            <NavbarWrapper />
          </Suspense>
          <main className="flex-1 min-h-0">{children}</main>{" "}
        </div>
      </CartProvider>
    </Suspense>
  );
}
