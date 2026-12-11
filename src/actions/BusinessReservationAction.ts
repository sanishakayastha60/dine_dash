"use server";

import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

// Get the currently logged-in business
async function getAuthenticatedBusiness() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id || session.user.role !== "BUSINESS") {
    return null;
  }

  const business = await prisma.businessInfo.findUnique({
    where: {
      userId: session.user.id,
    },
    select: {
      id: true,
    },
  });

  return business;
}

// 1. Get reservations belonging to the logged-in business
export async function getBusinessReservations() {
  try {
    const business = await getAuthenticatedBusiness();

    if (!business) {
      return {
        success: false,
        message: "Unauthorized or business profile not found.",
        reservations: [],
      };
    }

    const reservations = await prisma.reservation.findMany({
      where: {
        businessId: business.id,
      },
      include: {
        businessTable: {
          select: {
            id: true,
            tableNumber: true,
            capacity: true,
          },
        },
      },
      orderBy: [
        {
          reservationDate: "asc",
        },
        {
          createdAt: "desc",
        },
      ],
    });

    return {
      success: true,
      reservations,
    };
  } catch (error) {
    console.error("Get business reservations error:", error);

    return {
      success: false,
      message: "Failed to retrieve reservations.",
      reservations: [],
    };
  }
}

// 2. Confirm a pending reservation and allocate a table
export async function confirmReservation(
  reservationId: string,
  tableId?: string,
) {
  try {
    if (!reservationId?.trim()) {
      return {
        success: false,
        message: "Invalid reservation ID.",
      };
    }

    if (tableId !== undefined && !tableId.trim()) {
      return {
        success: false,
        message: "Invalid table ID.",
      };
    }
    const business = await getAuthenticatedBusiness();

    if (!business) {
      return {
        success: false,
        message: "Unauthorized or business profile not found.",
      };
    }

    // Retry serialization conflicts
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const result = await prisma.$transaction(
          async (tx) => {
            // Find reservation belonging to this business
            const reservation = await tx.reservation.findFirst({
              where: {
                id: reservationId,
                businessId: business.id,
                status: "PENDING",
              },
              select: {
                id: true,
                reservationDate: true,
                guestCount: true,
                durationMinutes: true,
              },
            });

            if (!reservation) {
              throw new Error("RESERVATION_NOT_FOUND");
            }

            if (reservation.reservationDate <= new Date()) {
              throw new Error("RESERVATION_TIME_PASSED");
            }

            const reservationEnd = new Date(
              reservation.reservationDate.getTime() +
                reservation.durationMinutes * 60 * 1000,
            );
            const tables = await tx.businessTable.findMany({
              where: {
                businessId: business.id,
                isActive: true,
                capacity: {
                  gte: reservation.guestCount,
                },
                ...(tableId ? { id: tableId } : {}),
              },
              select: {
                id: true,
                tableNumber: true,
                capacity: true,
                reservation: {
                  where: {
                    status: "CONFIRMED",
                    reservationDate: {
                      lt: reservationEnd,
                    },
                  },
                  select: {
                    reservationDate: true,
                    durationMinutes: true,
                  },
                },
              },
              orderBy: {
                capacity: "asc",
              },
            });

            const availableTable = tables.find((table) => {
              return !table.reservation.some((existing) => {
                const existingEnd = new Date(
                  existing.reservationDate.getTime() +
                    existing.durationMinutes * 60 * 1000,
                );

                return existingEnd > reservation.reservationDate;
              });
            });

            if (!availableTable) {
              throw new Error("NO_TABLE_AVAILABLE");
            }
            // Check whether the selected table has a conflicting reservation
            const hasConflict = availableTable.reservation.some((existing) => {
              const existingEnd = new Date(
                existing.reservationDate.getTime() +
                  existing.durationMinutes * 60 * 1000,
              );

              return existingEnd > reservation.reservationDate;
            });

            if (hasConflict) {
              throw new Error("NO_TABLE_AVAILABLE");
            }

            // Assign table and confirm reservation
            const updatedReservation = await tx.reservation.update({
              where: {
                id: reservation.id,
              },
              data: {
                tableId: availableTable.id,
                status: "CONFIRMED",
              },
              include: {
                businessTable: {
                  select: {
                    tableNumber: true,
                    capacity: true,
                  },
                },
              },
            });

            return updatedReservation;
          },
          {
            isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
            maxWait: 5000,
            timeout: 10000,
          },
        );

        return {
          success: true,
          message: "Reservation confirmed and table allocated successfully.",
          reservation: result,
        };
      } catch (error) {
        const code = (error as { code?: string })?.code;

        if (code === "P2034" && attempt < 2) {
          continue;
        }

        if (error instanceof Error) {
          if (error.message === "RESERVATION_NOT_FOUND") {
            return {
              success: false,
              message:
                "Reservation not found or it has already been processed.",
            };
          }

          if (error.message === "RESERVATION_TIME_PASSED") {
            return {
              success: false,
              message: "This reservation time has already passed.",
            };
          }

          if (error.message === "NO_TABLE_AVAILABLE") {
            return {
              success: false,
              message:
                "No suitable table is currently available for this reservation.",
            };
          }
        }

        if (code === "P2034") {
          return {
            success: false,
            message: "High booking activity. Please try confirming again.",
          };
        }

        throw error;
      }
    }

    return {
      success: false,
      message: "Unable to confirm reservation. Please try again.",
    };
  } catch (error) {
    console.error("Confirm reservation error:", error);

    return {
      success: false,
      message: "Failed to confirm reservation.",
    };
  }
}

export async function rejectReservation(reservationId: string) {
  try {
    if (!reservationId?.trim()) {
      return {
        success: false,
        message: "Invalid reservation ID.",
      };
    }

    const business = await getAuthenticatedBusiness();

    if (!business) {
      return {
        success: false,
        message: "Unauthorized or business profile not found.",
      };
    }

    const result = await prisma.reservation.updateMany({
      where: {
        id: reservationId,
        businessId: business.id,
        status: "PENDING",
      },
      data: {
        status: "REJECTED",
        tableId: null,
      },
    });

    if (result.count === 0) {
      return {
        success: false,
        message: "Reservation not found or it has already been processed.",
      };
    }

    return {
      success: true,
      message: "Reservation rejected successfully.",
    };
  } catch (error) {
    console.error("Reject reservation error:", error);

    return {
      success: false,
      message: "Failed to reject reservation.",
    };
  }
}
