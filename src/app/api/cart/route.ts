import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/getCurrentUser";
import { randomUUID } from "crypto";
const now = new Date();
export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user || user.role !== "USER") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const cart = await prisma.cart.findUnique({
      where: { userId: user.id },
      include: {
        cartItem: {
          include: {
            menuItem: {
              include: {
                business: true,
              },
            },
          },
        },
        cartBusiness: {
          include: {
            businessInfo: true,
          },
        },
      },
    });

    return NextResponse.json({
      cart,
    });
  } catch (error) {
    console.error("GET CART ERROR:", error);

    return NextResponse.json(
      { message: "Failed to fetch cart" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    console.log("CART AUTH DEBUG:", {
      authenticated: !!user,
      userId: user?.id,
      role: user?.role,
    });

    if (!user || user.role !== "USER") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();

    const { menuItemId, quantity = 1, fulfillmentType } = body;

    if (
      typeof menuItemId !== "string" ||
      !menuItemId.trim() ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > 99 ||
      (fulfillmentType !== undefined &&
        !["DINE_IN", "PICKUP"].includes(fulfillmentType))
    ) {
      return NextResponse.json(
        { message: "Invalid menu item or quantity" },
        { status: 400 },
      );
    }

    const menuItem = await prisma.menuItem.findUnique({
      where: { id: menuItemId },
      select: {
        id: true,
        isAvailable: true,
        businessId: true,
        business: {
          select: {
            allowDineIn: true,
            allowPickup: true,
          },
        },
      },
    });

    if (!menuItem) {
      return NextResponse.json(
        { message: "Food item not found" },
        { status: 404 },
      );
    }

    if (!menuItem.isAvailable) {
      return NextResponse.json(
        { message: "This food item is unavailable" },
        { status: 400 },
      );
    }

    if (fulfillmentType === "DINE_IN" && !menuItem.business.allowDineIn) {
      return NextResponse.json(
        { message: "Dine In is not supported by this restaurant" },
        { status: 400 },
      );
    }

    if (fulfillmentType === "PICKUP" && !menuItem.business.allowPickup) {
      return NextResponse.json(
        { message: "Pickup is not supported by this restaurant" },
        { status: 400 },
      );
    }
    const result = await prisma.$transaction(async (tx) => {
      const cart = await tx.cart.upsert({
        where: { userId: user.id },
        create: {
          id: randomUUID(),
          userId: user.id,
          updatedAt: now,
        },
        update: {
          updatedAt: now,
        },
      });

      // const existingPreference = await tx.cartBusiness.findUnique({
      //   where: {
      //     cartId_businessId: {
      //       cartId: cart.id,
      //       businessId: menuItem.businessId,
      //     },
      //   },
      // });

      // if (
      //   existingPreference &&
      //   existingPreference.fulfillmentType !== fulfillmentType
      // ) {
      //   throw new Error("ORDER_TYPE_MISMATCH");
      // }

      const existingItem = await tx.cartItem.findUnique({
        where: {
          cartId_menuItemId: {
            cartId: cart.id,
            menuItemId,
          },
        },
        select: {
          quantity: true,
        },
      });

      if ((existingItem?.quantity ?? 0) + quantity > 99) {
        throw new Error("MAX_QUANTITY_EXCEEDED");
      }

      if (fulfillmentType) {
        await tx.cartBusiness.upsert({
          where: {
            cartId_businessId: {
              cartId: cart.id,
              businessId: menuItem.businessId,
            },
          },
          create: {
            id: randomUUID(),
            cartId: cart.id,
            businessId: menuItem.businessId,
            fulfillmentType,
            updatedAt: new Date(),
          },
          update: {
            fulfillmentType,
            updatedAt: new Date(),
          },
        });
      }

      return tx.cartItem.upsert({
        where: {
          cartId_menuItemId: {
            cartId: cart.id,
            menuItemId,
          },
        },
        create: {
          id: randomUUID(),
          cartId: cart.id,
          menuItemId,
          quantity,
          updatedAt: now,
        },
        update: {
          quantity: { increment: quantity },
        },
        include: {
          menuItem: {
            include: {
              business: true,
            },
          },
        },
      });
    });

    return NextResponse.json(
      {
        message: "Item added to cart",
        item: result,
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "MAX_QUANTITY_EXCEEDED") {
        return NextResponse.json(
          { message: "Maximum quantity is 99" },
          { status: 400 },
        );
      }
      // if (error.message === "ORDER_TYPE_MISMATCH") {
      //   return NextResponse.json(
      //     {
      //       message:
      //         "You have already selected a different ordering type for this restaurant.",
      //     },
      //     { status: 409 },
      //   );
      // }
    }

    console.error("ADD TO CART ERROR:", error);

    return NextResponse.json(
      {
        message:
          error instanceof Error ? error.message : "Unknown server error",
      },
      { status: 500 },
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user || user.role !== "USER") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { menuItemId, quantity } = body;

    if (
      typeof menuItemId !== "string" ||
      !menuItemId.trim() ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > 99
    ) {
      return NextResponse.json(
        { message: "Invalid quantity" },
        { status: 400 },
      );
    }

    const cart = await prisma.cart.findUnique({
      where: { userId: user.id },
      select: { id: true },
    });

    if (!cart) {
      return NextResponse.json({ message: "Cart not found" }, { status: 404 });
    }

    const result = await prisma.cartItem.updateMany({
      where: {
        cartId: cart.id,
        menuItemId,
      },
      data: { quantity },
    });

    if (result.count === 0) {
      return NextResponse.json(
        { message: "Cart item not found" },
        { status: 404 },
      );
    }

    return NextResponse.json({
      message: "Cart updated successfully",
    });
  } catch (error) {
    console.error("UPDATE CART ERROR:", error);

    return NextResponse.json(
      { message: "Failed to update cart" },
      { status: 500 },
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user || user.role !== "USER") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { menuItemId } = await request.json();

    if (typeof menuItemId !== "string" || !menuItemId.trim()) {
      return NextResponse.json(
        { message: "Invalid menu item" },
        { status: 400 },
      );
    }

    const cart = await prisma.cart.findUnique({
      where: { userId: user.id },
      select: { id: true },
    });

    if (!cart) {
      return NextResponse.json({ message: "Cart not found" }, { status: 404 });
    }

    await prisma.$transaction(async (tx) => {
      const item = await tx.cartItem.findUnique({
        where: {
          cartId_menuItemId: {
            cartId: cart.id,
            menuItemId,
          },
        },
        select: {
          menuItem: {
            select: { businessId: true },
          },
        },
      });

      if (!item) {
        throw new Error("CART_ITEM_NOT_FOUND");
      }

      await tx.cartItem.delete({
        where: {
          cartId_menuItemId: {
            cartId: cart.id,
            menuItemId,
          },
        },
      });

      const remainingItems = await tx.cartItem.count({
        where: {
          cartId: cart.id,
          menuItem: {
            businessId: item.menuItem.businessId,
          },
        },
      });

      if (remainingItems === 0) {
        await tx.cartBusiness.deleteMany({
          where: {
            cartId: cart.id,
            businessId: item.menuItem.businessId,
          },
        });
      }
    });

    return NextResponse.json({
      message: "Item removed from cart",
    });
  } catch (error) {
    if (error instanceof Error && error.message === "CART_ITEM_NOT_FOUND") {
      return NextResponse.json(
        { message: "Cart item not found" },
        { status: 404 },
      );
    }

    console.error("REMOVE CART ITEM ERROR:", error);

    return NextResponse.json(
      { message: "Failed to remove item" },
      { status: 500 },
    );
  }
}
