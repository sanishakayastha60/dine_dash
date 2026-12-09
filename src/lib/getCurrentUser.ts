import "server-only";

import { getServerSession } from "next-auth";
import { authOptions } from "./auth";
import { prisma } from "@/lib/prisma";

export async function getCurrentUser() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return null;
  }
  return {
    id: session.user.id,
    role: session.user.role,
    name: session.user.name,
    email: session.user.email,
    image: session.user.image,
  };
}

export async function getCurrentBusiness() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.email) {
    return null;
  }

  const business = await prisma.businessInfo.findFirst({
    where: {
      user: {
        email: session.user.email,
      },
    },
    select: {
      id: true,
      name: true,
      businessType: true,
      allowPickup: true,
      allowDineIn: true,
    },
  });

  return business;
}
