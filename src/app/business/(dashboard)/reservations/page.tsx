import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import BusinessReservationsClient from "@/app/components/business/BusinessReservationsClient";

export default async function BusinessReservationsPage() {
  const session = await getServerSession(authOptions);

  let businessId = "";
  let allowDineIn = false;
  let tables: { id: string; tableNumber: string; capacity: number }[] = [];

  if (session?.user?.id) {
    // <-- Place it right here inside BusinessReservationsPage
    const business = await prisma.businessInfo.findFirst({
      where: { userId: session.user.id },
      select: {
        id: true,
        allowDineIn: true,
        businessTable: {
          where: { isActive: true },
          select: {
            id: true,
            tableNumber: true,
            capacity: true,
          },
          orderBy: { tableNumber: "asc" },
        },
      },
    });

    if (business) {
      businessId = business.id;
      allowDineIn = business.allowDineIn;
      tables = business.businessTable;
    }
  }

  return (
    <BusinessReservationsClient
      businessId={businessId}
      allowDineIn={allowDineIn}
      tables={tables}
    />
  );
}
