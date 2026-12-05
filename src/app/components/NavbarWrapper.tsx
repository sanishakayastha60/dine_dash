import "server-only";
import { getCurrentUser } from "@/lib/getCurrentUser";
import Navbar from "./Navbar";

export default async function NavbarWrapper() {
  const user = await getCurrentUser();

  return <Navbar user={user} />;
}
