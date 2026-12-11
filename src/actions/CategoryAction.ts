"use server";

import { getCurrentUser } from "@/lib/getCurrentUser";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

async function getAuthenticatedBusiness() {
  const user = await getCurrentUser();

  if (!user || user.role !== "BUSINESS") {
    return null;
  }

  return prisma.businessInfo.findUnique({
    where: {
      userId: user.id,
    },
    select: {
      id: true,
    },
  });
}

export async function getCategories() {
  try {
    const business = await getAuthenticatedBusiness();

    if (!business) {
      return {
        success: false,
        message: "Business not found or unauthorized",
        categories: [],
      };
    }

    const categories = await prisma.category.findMany({
      orderBy: {
        name: "asc",
      },
      include: {
        businesses: {
          where: {
            businessInfoId: business.id,
          },
        },
      },
    });

    return {
      success: true,
      categories: categories.map((category) => ({
        id: category.id,
        name: category.name,
        description: category.description,
        imageUrl: category.imageUrl,
        isSelected: category.businesses.length > 0,
      })),
    };
  } catch (error) {
    console.error("GET CATEGORIES ERROR:", error);

    return {
      success: false,
      message: "Failed to fetch categories",
      categories: [],
    };
  }
}

export async function toggleCategory(categoryId: string) {
  try {
    const business = await getAuthenticatedBusiness();

    if (!business) {
      return {
        success: false,
        message: "Business not found or unauthorized",
      };
    }

    if (!categoryId || typeof categoryId !== "string") {
      return {
        success: false,
        message: "Invalid category ID",
      };
    }

    const category = await prisma.category.findUnique({
      where: {
        id: categoryId,
      },
    });

    if (!category) {
      return {
        success: false,
        message: "Category not found",
      };
    }

    const existing = await prisma.businessCategory.findUnique({
      where: {
        businessInfoId_categoryId: {
          businessInfoId: business.id,
          categoryId,
        },
      },
    });

    if (existing) {
      await prisma.businessCategory.delete({
        where: {
          id: existing.id,
        },
      });
    } else {
      await prisma.businessCategory.create({
        data: {
          businessInfoId: business.id,
          categoryId,
        },
      });
    }

    revalidatePath("/business/categories");
    revalidatePath("/business/menu");

    return {
      success: true,
      message: existing ? "Category deselected" : "Category selected",
    };
  } catch (error) {
    console.error("TOGGLE CATEGORY ERROR:", error);

    return {
      success: false,
      message: "Failed to update category",
    };
  }
}

export async function getSelectedCategories() {
  try {
    const business = await getAuthenticatedBusiness();

    if (!business) {
      return {
        success: false,
        message: "Business not found or unauthorized",
        categories: [],
      };
    }

    const selectedCategories = await prisma.businessCategory.findMany({
      where: {
        businessInfoId: business.id,
      },
      include: {
        category: true,
      },
      orderBy: {
        category: {
          name: "asc",
        },
      },
    });

    return {
      success: true,
      categories: selectedCategories.map((item) => ({
        id: item.category.id,
        name: item.category.name,
        description: item.category.description,
        imageUrl: item.category.imageUrl,
        isSelected: true,
      })),
    };
  } catch (error) {
    console.error("GET SELECTED CATEGORIES ERROR:", error);

    return {
      success: false,
      message: "Failed to fetch categories",
      categories: [],
    };
  }
}
