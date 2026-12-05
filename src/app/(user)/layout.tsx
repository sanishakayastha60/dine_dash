import { CartProvider } from "@/context/CardContext";
export default function UserLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <CartProvider>
      <div className="min-h-screen">
        <main>{children}</main>
      </div>
    </CartProvider>
  );
}
