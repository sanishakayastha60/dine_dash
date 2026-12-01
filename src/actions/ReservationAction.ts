"use server";

import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { randomBytes } from "crypto";

type CreateReservationInput = {
  businessId: string;
  date: string;
  time: string;
  guestCount: number;
  name: string;
  phone: string;
  email?: string;
  specialRequest?: string;
};

type AvailabilityInput = {
  businessId: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  guestCount: number;
};

export async function createReservation({
  businessId,
  date,
  time,
  guestCount,
  name,
  phone,
  email,
  specialRequest,
}: CreateReservationInput) {
  try {
    // 1. Validate input
    if (
      !businessId?.trim() ||
      !date ||
      !time ||
      !name?.trim() ||
      !phone?.trim() ||
      !Number.isInteger(guestCount) ||
      guestCount < 1 ||
      guestCount > 50
    ) {
      return {
        success: false,
        message: "Please provide all required reservation details.",
      };
    }

    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time)
    ) {
      return {
        success: false,
        message: "Invalid reservation date or time.",
      };
    }

    if (
      name.trim().length > 100 ||
      phone.trim().length > 30 ||
      (email && email.length > 254) ||
      (specialRequest && specialRequest.length > 1000)
    ) {
      return {
        success: false,
        message: "One or more fields exceed the allowed length.",
      };
    }

    if (email?.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return {
        success: false,
        message: "Please enter a valid email address.",
      };
    }

    // 2. Parse reservation date and time
    const [year, month, day] = date.split("-").map(Number);
    const [hours, minutes] = time.split(":").map(Number);

    const reservationDate = new Date(year, month - 1, day, hours, minutes);

    if (
      reservationDate.getFullYear() !== year ||
      reservationDate.getMonth() !== month - 1 ||
      reservationDate.getDate() !== day ||
      reservationDate.getHours() !== hours ||
      reservationDate.getMinutes() !== minutes ||
      reservationDate <= new Date()
    ) {
      return {
        success: false,
        message: "Please select a valid future reservation time.",
      };
    }

    // 3. Get logged-in customer if available
    const session = await getServerSession(authOptions);
    const customerId = session?.user?.id || null;

    const request = specialRequest?.trim() || null;

    // 4. Reservation duration
    const durationMinutes = 90;

    const reservationEnd = new Date(
      reservationDate.getTime() + durationMinutes * 60 * 1000,
    );

    // 5. Retry serializable transactions if concurrent
    // bookings cause a serialization conflict.
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const reservation = await prisma.$transaction(
          async (tx) => {
            // Verify restaurant
            const business = await tx.businessInfo.findFirst({
              where: {
                id: businessId,
                isVerified: true,
                allowDineIn: true,
              },
              select: {
                id: true,
              },
            });

            if (!business) {
              throw new Error("RESTAURANT_NOT_FOUND");
            }

            let tableId: string | null = null;

            // 6. Automatically allocate a table
            // only when there is no special request.
            if (!request) {
              const tables = await tx.businessTable.findMany({
                where: {
                  businessId,
                  isActive: true,
                  capacity: {
                    gte: guestCount,
                  },
                },
                select: {
                  id: true,
                  tableNumber: true,
                  capacity: true,
                  reservations: {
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
                return !table.reservations.some((existing) => {
                  const existingEnd = new Date(
                    existing.reservationDate.getTime() +
                      existing.durationMinutes * 60 * 1000,
                  );

                  return existingEnd > reservationDate;
                });
              });

              if (!availableTable) {
                throw new Error("NO_TABLE_AVAILABLE");
              }

              tableId = availableTable.id;
            }

            // 7. Create reservation
            const created = await tx.reservation.create({
              data: {
                bookingCode: `BK-${randomBytes(16).toString("hex").toUpperCase()}`,

                businessId,
                customerId,
                tableId,

                customerName: name.trim(),
                customerPhone: phone.trim(),
                customerEmail: email?.trim() || null,

                reservationDate,
                guestCount,
                durationMinutes,

                specialRequest: request,

                status: request ? "PENDING" : "CONFIRMED",
              },
              select: {
                id: true,
                bookingCode: true,
                status: true,
                reservationDate: true,
                guestCount: true,
              },
            });

            return created;
          },
          {
            isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
            maxWait: 5000,
            timeout: 10000,
          },
        );

        return {
          success: true,
          message: request
            ? "Reservation submitted. Waiting for restaurant approval."
            : "Your reservation has been confirmed!",
          reservation,
        };
      } catch (error) {
        const code = (error as { code?: string })?.code;

        // Retry serialization conflicts
        if (code === "P2034" && attempt < 2) {
          continue;
        }

        if (error instanceof Error) {
          if (error.message === "RESTAURANT_NOT_FOUND") {
            return {
              success: false,
              message: "Restaurant not found or dine-in is unavailable.",
            };
          }

          if (error.message === "NO_TABLE_AVAILABLE") {
            return {
              success: false,
              message: "Sorry, no suitable tables are available at this time.",
            };
          }
        }

        if (code === "P2034") {
          return {
            success: false,
            message: "High booking activity. Please try again.",
          };
        }

        throw error;
      }
    }

    return {
      success: false,
      message: "Unable to complete reservation. Please try again.",
    };
  } catch (error) {
    console.error("Create reservation error:", error);

    return {
      success: false,
      message: "Failed to create reservation.",
    };
  }
}

export async function getAvailableTables({
  businessId,
  date,
  time,
  guestCount,
}: AvailabilityInput) {
  try {
    if (
      !businessId ||
      !date ||
      !time ||
      !Number.isInteger(guestCount) ||
      guestCount < 1 ||
      guestCount > 50
    ) {
      return {
        success: false,
        message: "Invalid reservation details.",
        tables: [],
      };
    }

    // Validate date and time format
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time)
    ) {
      return {
        success: false,
        message: "Invalid reservation date or time.",
        tables: [],
      };
    }

    const [year, month, day] = date.split("-").map(Number);
    const [hours, minutes] = time.split(":").map(Number);

    const reservationDate = new Date(year, month - 1, day, hours, minutes);

    if (
      reservationDate.getFullYear() !== year ||
      reservationDate.getMonth() !== month - 1 ||
      reservationDate.getDate() !== day ||
      reservationDate.getHours() !== hours ||
      reservationDate.getMinutes() !== minutes ||
      reservationDate <= new Date()
    ) {
      return {
        success: false,
        message: "Please select a valid future reservation time.",
        tables: [],
      };
    }

    // Verify restaurant
    const business = await prisma.businessInfo.findFirst({
      where: {
        id: businessId,
        isVerified: true,
        allowDineIn: true,
      },
      select: {
        id: true,
      },
    });

    if (!business) {
      return {
        success: false,
        message: "Restaurant not found or dine-in is unavailable.",
        tables: [],
      };
    }

    // Default reservation duration: 90 minutes
    const durationMinutes = 90;

    const reservationEnd = new Date(
      reservationDate.getTime() + durationMinutes * 60 * 1000,
    );

    // Find active tables with enough capacity
    const tables = await prisma.businessTable.findMany({
      where: {
        businessId,
        isActive: true,
        capacity: {
          gte: guestCount,
        },
      },
      select: {
        id: true,
        tableNumber: true,
        capacity: true,
        reservations: {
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

    // Remove tables that have overlapping reservations
    const availableTables = tables.filter((table) => {
      return !table.reservations.some((reservation) => {
        const existingEnd = new Date(
          reservation.reservationDate.getTime() +
            reservation.durationMinutes * 60 * 1000,
        );

        return existingEnd > reservationDate;
      });
    });

    return {
      success: true,
      message: availableTables.length
        ? "Available tables found."
        : "No tables available for the selected time.",
      tables: availableTables.map((table) => ({
        id: table.id,
        tableNumber: table.tableNumber,
        capacity: table.capacity,
      })),
    };
  } catch (error) {
    console.error("Get available tables error:", error);

    return {
      success: false,
      message: "Failed to check table availability.",
      tables: [],
    };
  }
}
