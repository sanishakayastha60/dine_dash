import { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface User {
    id: string;
    role: "USER" | "BUSINESS" | "SUPERADMIN";
  }
  interface Session {
    user: {
      id: string;
      role: "USER" | "BUSINESS" | "SUPERADMIN";
      isVerified: boolean;
    } & DefaultSession["user"];
    name?: string | null;
    email?: string | null;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    role?: "USER" | "BUSINESS" | "SUPERADMIN";
    isVerified?: boolean;
  }
}
