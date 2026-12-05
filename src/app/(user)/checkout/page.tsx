import { Suspense } from "react";
import CheckoutPage from "./CheckoutPage";

export default function Page() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          Loading checkout...
        </div>
      }
    >
      <CheckoutPage />
    </Suspense>
  );
}
