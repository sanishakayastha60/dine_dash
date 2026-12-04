"use server";

import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";

async function getAuthorizedBusiness() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id || session.user.role !== "BUSINESS") {
    return null;
  }

  return prisma.businessInfo.findFirst({
    where: {
      userId: session.user.id,
    },
    select: {
      id: true,
      allowDineIn: true,
    },
  });
}

export async function createTable(tableNumber: string, capacity: number) {
  try {
    const business = await getAuthorizedBusiness();

    if (!business || !business.allowDineIn) {
      return {
        success: false,
        message: "Unauthorized or dine-in is disabled.",
      };
    }

    if (
      !tableNumber?.trim() ||
      !Number.isInteger(capacity) ||
      capacity < 1 ||
      capacity > 50
    ) {
      return {
        success: false,
        message: "Please provide valid table details.",
      };
    }

    await prisma.businessTable.create({
      data: {
        businessId: business.id,
        tableNumber: tableNumber.trim(),
        capacity,
      },
    });

    revalidatePath("/business/tables");

    return {
      success: true,
      message: "Table added successfully.",
    };
  } catch (error) {
    console.error("Create table error:", error);

    return {
      success: false,
      message: "Table number already exists or creation failed.",
    };
  }
}

export async function getBusinessTables() {
  try {
    const business = await getAuthorizedBusiness();

    if (!business) {
      return {
        success: false,
        tables: [],
      };
    }

    const tables = await prisma.businessTable.findMany({
      where: {
        businessId: business.id,
      },
      orderBy: {
        tableNumber: "asc",
      },
    });

    return {
      success: true,
      tables,
    };
  } catch (error) {
    console.error("Get tables error:", error);

    return {
      success: false,
      tables: [],
    };
  }
}

export async function updateTable(
  tableId: string,
  tableNumber: string,
  capacity: number,
  isActive: boolean,
) {
  try {
    const business = await getAuthorizedBusiness();

    if (!business) {
      return {
        success: false,
        message: "Unauthorized.",
      };
    }

    if (
      !tableId?.trim() ||
      !tableNumber?.trim() ||
      !Number.isInteger(capacity) ||
      capacity < 1 ||
      capacity > 50 ||
      typeof isActive !== "boolean"
    ) {
      return {
        success: false,
        message: "Invalid table details.",
      };
    }

    const result = await prisma.businessTable.updateMany({
      where: {
        id: tableId,
        businessId: business.id,
      },
      data: {
        tableNumber: tableNumber.trim(),
        capacity,
        isActive,
      },
    });

    if (result.count === 0) {
      return {
        success: false,
        message: "Table not found.",
      };
    }

    revalidatePath("/business/tables");

    return {
      success: true,
      message: "Table updated successfully.",
    };
  } catch (error) {
    console.error("Update table error:", error);

    return {
      success: false,
      message: "Failed to update table.",
    };
  }
}

export async function deleteTable(tableId: string) {
  try {
    const business = await getAuthorizedBusiness();

    if (!business) {
      return {
        success: false,
        message: "Unauthorized.",
      };
    }

    const table = await prisma.businessTable.findFirst({
      where: {
        id: tableId,
        businessId: business.id,
      },
      select: {
        id: true,
        reservations: {
          where: {
            status: {
              in: ["PENDING", "CONFIRMED"],
            },
          },
          select: {
            id: true,
          },
        },
      },
    });

    if (!table) {
      return {
        success: false,
        message: "Table not found.",
      };
    }

    if (table.reservations.length > 0) {
      return {
        success: false,
        message: "This table has active reservations. Deactivate it instead.",
      };
    }

    await prisma.businessTable.delete({
      where: {
        id: table.id,
      },
    });

    revalidatePath("/business/tables");

    return {
      success: true,
      message: "Table deleted successfully.",
    };
  } catch (error) {
    console.error("Delete table error:", error);

    return {
      success: false,
      message: "Failed to delete table.",
    };
  }
}
