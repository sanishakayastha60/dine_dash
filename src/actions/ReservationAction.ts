"use server";

import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { randomBytes } from "crypto";
import { ReservationStatus } from "@/generated/prisma/client";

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

type CreateManualReservationInput = {
  businessId: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  guestCount: number;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  tableId?: string;
  durationMinutes?: number;
  specialRequest?: string;
  status?: Extract<ReservationStatus, "PENDING" | "CONFIRMED">;
  allowPastSlot?: boolean;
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
            // Inside prisma.$transaction in createReservation (after tx.reservation.create):
            await tx.notification.create({
              data: {
                businessId: business.id,
                type: "NEW_RESERVATION",
                title: request
                  ? "New Reservation Request"
                  : "New Reservation Confirmed",
                message: request
                  ? `${name.trim()} requested a reservation for ${guestCount} guests. Approval required.`
                  : `${name.trim()} booked a table for ${guestCount} guests.`,
                link: "/business/reservations",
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

    // Remove tables that have overlapping reservations
    const availableTables = tables.filter((table) => {
      return !table.reservation.some((reservation) => {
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

export async function createManualReservation({
  businessId,
  date,
  time,
  guestCount,
  customerName,
  customerPhone,
  customerEmail,
  tableId: requestedTableId,
  durationMinutes = 90,
  specialRequest,
  status = "CONFIRMED",
  allowPastSlot = true,
}: CreateManualReservationInput) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return {
        success: false,
        message: "Unauthorized. Please sign in to create a reservation.",
      };
    }

    if (!businessId?.trim()) {
      return {
        success: false,
        message: "Business ID is missing. Please refresh and try again.",
      };
    }

    if (!customerName?.trim()) {
      return {
        success: false,
        message: "Customer name is required.",
      };
    }

    if (!customerPhone?.trim()) {
      return {
        success: false,
        message: "Customer phone number is required.",
      };
    }

    if (!date || !time) {
      return {
        success: false,
        message: "Reservation date and time are required.",
      };
    }

    const parsedGuestCount = Number(guestCount);
    if (
      !Number.isInteger(parsedGuestCount) ||
      parsedGuestCount < 1 ||
      parsedGuestCount > 50
    ) {
      return {
        success: false,
        message: "Guest count must be a whole number between 1 and 50.",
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
      !Number.isInteger(durationMinutes) ||
      durationMinutes < 15 ||
      durationMinutes > 480
    ) {
      return {
        success: false,
        message: "Duration must be between 15 and 480 minutes.",
      };
    }

    if (
      customerName.trim().length > 100 ||
      customerPhone.trim().length > 30 ||
      (customerEmail && customerEmail.length > 254) ||
      (specialRequest && specialRequest.length > 1000)
    ) {
      return {
        success: false,
        message: "One or more fields exceed the allowed length.",
      };
    }

    if (
      customerEmail?.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail.trim())
    ) {
      return {
        success: false,
        message: "Please enter a valid email address.",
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
      reservationDate.getMinutes() !== minutes
    ) {
      return {
        success: false,
        message: "Invalid calendar date or time.",
      };
    }

    if (!allowPastSlot && reservationDate <= new Date()) {
      return {
        success: false,
        message: "Please select a future reservation time.",
      };
    }

    const cleanSpecialRequest = specialRequest?.trim() || null;
    const reservationEnd = new Date(
      reservationDate.getTime() + durationMinutes * 60 * 1000,
    );

    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const reservation = await prisma.$transaction(
          async (tx) => {
            // Confirm business exists and belongs to the signed-in owner
            // Adjust `userId: session.user.id` if BusinessInfo uses another owner field
            const business = await tx.businessInfo.findFirst({
              where: {
                id: businessId,
                userId: session.user.id,
                allowDineIn: true,
              },
              select: {
                id: true,
              },
            });

            if (!business) {
              throw new Error("DineIn disabled");
            }

            let assignedTableId: string | null = null;

            if (requestedTableId?.trim()) {
              const table = await tx.businessTable.findFirst({
                where: {
                  id: requestedTableId.trim(),
                  businessId,
                  isActive: true,
                },
                select: {
                  id: true,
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
              });

              if (!table) {
                throw new Error("TABLE_NOT_FOUND");
              }

              if (table.capacity < guestCount) {
                throw new Error("TABLE_CAPACITY_EXCEEDED");
              }

              const hasConflict = table.reservation.some((existing) => {
                const existingEnd = new Date(
                  existing.reservationDate.getTime() +
                    existing.durationMinutes * 60 * 1000,
                );
                return existingEnd > reservationDate;
              });

              if (hasConflict && status === "CONFIRMED") {
                throw new Error("TABLE_CONFLICT");
              }

              assignedTableId = table.id;
            } else if (status === "CONFIRMED") {
              // Auto-assign smallest available table when no tableId is specified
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
                  return existingEnd > reservationDate;
                });
              });

              assignedTableId = availableTable?.id ?? null;
            }

            const created = await tx.reservation.create({
              data: {
                bookingCode: `BK-${randomBytes(16).toString("hex").toUpperCase()}`,
                businessId,
                customerId: null,
                tableId: assignedTableId,
                customerName: customerName.trim(),
                customerPhone: customerPhone.trim(),
                customerEmail: customerEmail?.trim() || null,
                reservationDate,
                guestCount,
                durationMinutes,
                specialRequest: cleanSpecialRequest,
                status,
              },
              select: {
                id: true,
                bookingCode: true,
                status: true,
                reservationDate: true,
                guestCount: true,
                tableId: true,
              },
            });

            // Create business notification
            await tx.notification.create({
              data: {
                businessId: business.id,
                type: "NEW_RESERVATION",
                title: "New Manual Reservation",
                message: `${customerName.trim()} created a reservation for ${guestCount} guests on ${date} at ${time}.`,
                link: "/business/reservations",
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
          message: "Manual reservation created.",
          reservation,
        };
      } catch (error) {
        const code = (error as { code?: string })?.code;

        if (code === "P2034" && attempt < 2) {
          continue;
        }

        if (error instanceof Error) {
          switch (error.message) {
            case "DineIn disabled":
              return {
                success: false,
                message:
                  "Reservations are not available because this business is set to pickup only.",
              };
            case "TABLE_NOT_FOUND":
              return {
                success: false,
                message: "Selected table was not found or is inactive.",
              };
            case "TABLE_CAPACITY_EXCEEDED":
              return {
                success: false,
                message: "Selected table cannot accommodate this guest count.",
              };
            case "TABLE_CONFLICT":
              return {
                success: false,
                message:
                  "Selected table already has a confirmed reservation at this time.",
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
    console.error("Create manual reservation error:", error);
    return {
      success: false,
      message: "Failed to create manual reservation.",
    };
  }
}

export async function confirmReservation(
  reservationId: string,
  tableId: string,
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return {
        success: false,
        message: "Unauthorized. Please sign in.",
      };
    }

    if (!reservationId?.trim() || !tableId?.trim()) {
      return {
        success: false,
        message: "Reservation and table are required.",
      };
    }

    const result = await prisma.$transaction(
      async (tx) => {
        // Find reservation and verify business ownership
        const reservation = await tx.reservation.findFirst({
          where: {
            id: reservationId,
            businessInfo: {
              userId: session.user.id,
            },
            status: "PENDING",
          },
          select: {
            id: true,
            businessId: true,
            reservationDate: true,
            guestCount: true,
            durationMinutes: true,
            customerName: true,
          },
        });

        if (!reservation) {
          throw new Error("RESERVATION_NOT_FOUND");
        }

        // Check selected table
        const table = await tx.businessTable.findFirst({
          where: {
            id: tableId,
            businessId: reservation.businessId,
            isActive: true,
          },
          select: {
            id: true,
            capacity: true,
            reservation: {
              where: {
                status: "CONFIRMED",
                reservationDate: {
                  lt: new Date(
                    reservation.reservationDate.getTime() +
                      reservation.durationMinutes * 60 * 1000,
                  ),
                },
              },
              select: {
                reservationDate: true,
                durationMinutes: true,
              },
            },
          },
        });

        if (!table) {
          throw new Error("TABLE_NOT_FOUND");
        }

        if (table.capacity < reservation.guestCount) {
          throw new Error("TABLE_CAPACITY_EXCEEDED");
        }

        const reservationEnd = new Date(
          reservation.reservationDate.getTime() +
            reservation.durationMinutes * 60 * 1000,
        );

        const hasConflict = table.reservation.some((existing) => {
          const existingEnd = new Date(
            existing.reservationDate.getTime() +
              existing.durationMinutes * 60 * 1000,
          );

          return existingEnd > reservation.reservationDate;
        });

        if (hasConflict) {
          throw new Error("TABLE_CONFLICT");
        }

        // Confirm reservation and assign table
        const updatedReservation = await tx.reservation.update({
          where: {
            id: reservation.id,
          },
          data: {
            tableId: table.id,
            status: "CONFIRMED",
          },
          select: {
            id: true,
            status: true,
            tableId: true,
            bookingCode: true,
          },
        });

        await tx.notification.create({
          data: {
            businessId: reservation.businessId,
            type: "NEW_RESERVATION",
            title: "Reservation Confirmed",
            message: `${reservation.customerName}'s reservation has been confirmed.`,
            link: "/business/reservations",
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
      message: "Reservation confirmed successfully.",
      reservation: result,
    };
  } catch (error) {
    if (error instanceof Error) {
      switch (error.message) {
        case "RESERVATION_NOT_FOUND":
          return {
            success: false,
            message: "Reservation not found or already processed.",
          };

        case "TABLE_NOT_FOUND":
          return {
            success: false,
            message: "Selected table was not found or is inactive.",
          };

        case "TABLE_CAPACITY_EXCEEDED":
          return {
            success: false,
            message: "Selected table cannot accommodate these guests.",
          };

        case "TABLE_CONFLICT":
          return {
            success: false,
            message: "This table is already booked for that time.",
          };
      }
    }

    console.error("Confirm reservation error:", error);

    return {
      success: false,
      message: "Failed to confirm reservation.",
    };
  }
}
