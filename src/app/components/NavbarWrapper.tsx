import { getCurrentUser } from "@/lib/getCurrentUser";
import Navbar from "./Navbar";
import OrderTypeSelector from "@/app/components/OrderTypeSelector";
export default async function NavbarWrapper() {
  const user = await getCurrentUser();

  return (
    <div>
      <Navbar user={user} />
      <OrderTypeSelector isLoggedIn={!!user} />
    </div>
  );
}
